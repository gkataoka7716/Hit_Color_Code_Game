from io import BytesIO

import pytest
from PIL import Image
from sqlalchemy.orm import Session

from app.api.routes.games import _render_color_image, create_answer
from app.schemas.game import CreateAnswerRequest
from app.services.games import AnswerSubmission


def test_render_color_image_returns_png_for_stored_color() -> None:
    image = Image.open(BytesIO(_render_color_image("#FF0000")))

    assert image.format == "PNG"
    assert image.size == (256, 256)
    assert image.getpixel((0, 0)) == (255, 0, 0)


@pytest.mark.parametrize(
    ("answer_count", "color_code"),
    [
        (0, "#A1B2C3"),
        (11, "#A1B2C3"),
        (1, "A1B2C3"),
        (1, "#GGGGGG"),
    ],
)
def test_create_answer_request_rejects_invalid_values(
    answer_count: int,
    color_code: str,
) -> None:
    with pytest.raises(ValueError):
        CreateAnswerRequest(
            id="game-id",
            answer_count=answer_count,
            color_code=color_code,
        )


def test_create_answer_request_normalizes_valid_color() -> None:
    request = CreateAnswerRequest(
        id="game-id",
        answer_count=1,
        color_code="#a1b2c3",
    )

    assert request.color_code == "#A1B2C3"


def test_create_answer_returns_counts_without_positions(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    class _GameService:
        def __init__(self, _repository: object) -> None:
            pass

        def submit_answer(
            self,
            game_id: str,
            answer_count: int,
            color_code: str,
        ) -> AnswerSubmission:
            submission = AnswerSubmission(
                game_id=game_id,
                result="BLOW",
                color_code=None,
                hit_count=4,
                blow_count=2,
                remaining_answers=9,
            )
            return submission

    monkeypatch.setattr("app.api.routes.games.GameService", _GameService)

    response = create_answer(
        CreateAnswerRequest(
            id="game-id",
            answer_count=1,
            color_code="#A3B2C1",
        ),
        db=Session(),
    )

    assert response.model_dump(exclude_none=True) == {
        "id": "game-id",
        "result": "BLOW",
        "hit_count": 4,
        "blow_count": 2,
        "remaining_answers": 9,
    }
