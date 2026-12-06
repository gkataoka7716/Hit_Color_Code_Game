from io import BytesIO

import pytest
from PIL import Image

from app.api.routes.games import _render_color_image
from app.schemas.game import CreateAnswerRequest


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
