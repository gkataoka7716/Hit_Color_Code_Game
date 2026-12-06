import secrets
from dataclasses import dataclass
from typing import Literal

from app.services.ports import GameRepositoryPort, RepositoryError


class GameCreationError(Exception):
    pass


class GameLookupError(Exception):
    pass


class GameNotFoundError(Exception):
    pass


class GameCompletedError(Exception):
    pass


class AnswerSubmissionError(Exception):
    pass


class AnswerCountMismatchError(Exception):
    pass


@dataclass(frozen=True)
class AnswerSubmission:
    result: Literal["CONTINUE", "CORRECT", "GAME_OVER"]
    color_code: str | None
    hit_count: int | None
    blow_count: int | None
    remaining_answers: int


class GameService:
    def __init__(self, repository: GameRepositoryPort) -> None:
        self.repository = repository

    def create_game(self) -> str:
        game_id = secrets.token_hex(16)
        answer = f"#{secrets.token_hex(3)}"
        try:
            self.repository.create_game(game_id, answer)
        except RepositoryError:
            raise GameCreationError from None
        return game_id

    def get_color_code(self, game_id: str) -> str:
        try:
            game = self.repository.get_game(game_id)
        except RepositoryError:
            raise GameLookupError from None
        if game is None:
            raise GameNotFoundError
        color_code = game.answer.upper()
        return color_code

    def submit_answer(
        self,
        game_id: str,
        answer_count: int,
        color_code: str,
    ) -> AnswerSubmission:
        try:
            game = self.repository.get_game_for_update(game_id)
            if game is None:
                raise GameNotFoundError

            last_answer = self.repository.get_latest_answer(game_id)
            if last_answer is not None and (
                last_answer.result == "HIT" or last_answer.index >= 10
            ):
                raise GameCompletedError

            answer_index = (last_answer.index if last_answer else 0) + 1
            if answer_count != answer_index:
                raise AnswerCountMismatchError

            hit_positions, blow_positions = _judge_color(
                color_code, game.answer.upper()
            )
            if len(hit_positions) == 6:
                guess_result: Literal["HIT", "BLOW", "MISS"] = "HIT"
            elif hit_positions or blow_positions:
                guess_result = "BLOW"
            else:
                guess_result = "MISS"
            answer = self.repository.create_answer(
                game_id=game_id,
                index=answer_index,
                color=color_code,
                result=guess_result,
            )
        except (
            GameNotFoundError,
            GameCompletedError,
            AnswerCountMismatchError,
        ):
            self.repository.rollback()
            raise
        except RepositoryError:
            raise AnswerSubmissionError from None

        remaining_answers = max(10 - answer.index, 0)
        if guess_result == "HIT":
            result: Literal["CONTINUE", "CORRECT", "GAME_OVER"] = "CORRECT"
        elif remaining_answers == 0:
            result = "GAME_OVER"
        else:
            result = "CONTINUE"
        submission = AnswerSubmission(
            result=result,
            color_code=game.answer.upper()
            if result in ("CORRECT", "GAME_OVER")
            else None,
            hit_count=None if result == "GAME_OVER" else len(hit_positions),
            blow_count=None if result == "GAME_OVER" else len(blow_positions),
            remaining_answers=remaining_answers,
        )
        return submission


def _judge_color(guess: str, answer: str) -> tuple[list[int], list[int]]:
    guess_digits = guess[1:]
    answer_digits = answer[1:]
    hit_positions: list[int] = []
    for index, (guess_digit, answer_digit) in enumerate(
        zip(guess_digits, answer_digits)
    ):
        if guess_digit == answer_digit:
            hit_positions.append(index)

    remaining_answer_digits: dict[str, int] = {}
    for index, answer_digit in enumerate(answer_digits):
        if index not in hit_positions:
            remaining_answer_digits[answer_digit] = (
                remaining_answer_digits.get(answer_digit, 0) + 1
            )

    blow_positions: list[int] = []
    for index, guess_digit in enumerate(guess_digits):
        if index in hit_positions:
            continue
        if remaining_answer_digits.get(guess_digit, 0) > 0:
            blow_positions.append(index)
            remaining_answer_digits[guess_digit] -= 1

    return hit_positions, blow_positions