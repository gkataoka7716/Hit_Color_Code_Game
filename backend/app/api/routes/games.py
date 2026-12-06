from io import BytesIO
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from PIL import Image
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.games import GameRepository
from app.schemas.game import (
    CreateAnswerRequest,
    CreateAnswerResponse,
    CreateGameResponse,
)
from app.services.games import (
    AnswerCountMismatchError,
    AnswerSubmissionError,
    GameCompletedError,
    GameCreationError,
    GameLookupError,
    GameNotFoundError,
    GameService,
)

router = APIRouter()
COLOR_IMAGE_SIZE = 256


def _render_color_image(color_code: str) -> bytes:
    image = Image.new(
        "RGB",
        (COLOR_IMAGE_SIZE, COLOR_IMAGE_SIZE),
        color_code,
    )
    image_data = BytesIO()
    image.save(image_data, format="PNG")
    image_bytes = image_data.getvalue()
    return image_bytes


@router.post(
    "/create/colorCode",
    response_model=CreateGameResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_color_code(
    db: Annotated[Session, Depends(get_db)],
) -> CreateGameResponse:
    service = GameService(GameRepository(db))
    try:
        game_id = service.create_game()
    except GameCreationError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Game creation failed",
        ) from None

    response = CreateGameResponse(code=game_id)
    return response


@router.get("/games/{game_id}/color-image", response_class=Response)
def get_color_image(
    game_id: str,
    db: Annotated[Session, Depends(get_db)],
) -> Response:
    service = GameService(GameRepository(db))
    try:
        color_code = service.get_color_code(game_id)
    except GameNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Game not found",
        ) from None
    except GameLookupError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Game lookup failed",
        ) from None

    response = Response(
        content=_render_color_image(color_code),
        media_type="image/png",
        headers={"Cache-Control": "no-store"},
    )
    return response


@router.post(
    "/games/answers",
    response_model=CreateAnswerResponse,
    response_model_exclude_none=True,
    status_code=status.HTTP_201_CREATED,
)
def create_answer(
    request: CreateAnswerRequest,
    db: Annotated[Session, Depends(get_db)],
) -> CreateAnswerResponse:
    service = GameService(GameRepository(db))
    try:
        answer = service.submit_answer(
            request.id,
            request.answer_count,
            request.color_code,
        )
    except GameNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Game not found",
        ) from None
    except AnswerCountMismatchError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Answer count does not match",
        ) from None
    except GameCompletedError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Game is already completed",
        ) from None
    except AnswerSubmissionError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Answer submission failed",
        ) from None

    response = CreateAnswerResponse(
        id=answer.game_id,
        result=answer.result,
        color_code=answer.color_code,
        hit_positions=answer.hit_positions,
        blow_positions=answer.blow_positions,
        remaining_answers=answer.remaining_answers,
    )
    return response
