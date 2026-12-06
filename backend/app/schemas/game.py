import re
from typing import Literal

from pydantic import BaseModel, field_validator


class CreateGameResponse(BaseModel):
    code: str


class CreateAnswerRequest(BaseModel):
    id: str
    answer_count: int
    color_code: str

    @field_validator("answer_count")
    @classmethod
    def validate_answer_count(cls, value: int) -> int:
        if not 1 <= value <= 10:
            raise ValueError("answer_count must be between 1 and 10")
        return value

    @field_validator("color_code")
    @classmethod
    def normalize_color(cls, value: str) -> str:
        if re.fullmatch(r"#[0-9A-Fa-f]{6}", value) is None:
            raise ValueError("color must be a #RRGGBB hex color")
        normalized_value = value.upper()
        return normalized_value


class CreateAnswerResponse(BaseModel):
    id: str
    result: Literal["HIT", "BLOW", "MISS"]
    color_code: str | None = None
    hit_positions: list[int] | None = None
    blow_positions: list[int] | None = None
    remaining_answers: int
