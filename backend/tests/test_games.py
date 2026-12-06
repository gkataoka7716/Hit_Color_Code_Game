import unittest
from dataclasses import dataclass
from io import BytesIO

from PIL import Image

from app.api.routes.games import _render_color_image
from app.services.games import (
    AnswerCountMismatchError,
    GameService,
    _judge_color,
)


@dataclass
class _Game:
    answer: str


@dataclass
class _Answer:
    identifier: int
    index: int
    color: str
    result: str


class _GameRepository:
    def __init__(self, answer: str) -> None:
        self.game = _Game(answer)
        self.answers: list[_Answer] = []

    def get_game_for_update(self, game_id: str) -> _Game:
        return self.game

    def get_game(self, game_id: str) -> _Game:
        return self.game

    def get_latest_answer(self, game_id: str) -> _Answer | None:
        if not self.answers:
            return None
        latest_answer = self.answers[-1]
        return latest_answer

    def create_answer(
        self,
        game_id: str,
        index: int,
        color: str,
        result: str,
    ) -> _Answer:
        answer = _Answer(len(self.answers) + 1, index, color, result)
        self.answers.append(answer)
        return answer

    def rollback(self) -> None:
        pass


class GameServiceTests(unittest.TestCase):
    def test_get_color_code_returns_stored_answer(self) -> None:
        service = GameService(_GameRepository("#A1B2C3"))

        self.assertEqual(service.get_color_code("game-id"), "#A1B2C3")

    def test_color_image_contains_stored_rgb_color(self) -> None:
        image = Image.open(BytesIO(_render_color_image("#FF0000")))

        self.assertEqual(image.format, "PNG")
        self.assertEqual(image.size, (256, 256))
        self.assertEqual(image.getpixel((0, 0)), (255, 0, 0))

    def test_judge_returns_guess_positions_without_duplicate_blows(self) -> None:
        hit_positions, blow_positions = _judge_color("#A3B2C1", "#A1B2C3")

        self.assertEqual(hit_positions, [0, 2, 3, 4])
        self.assertEqual(blow_positions, [1, 5])

    def test_incomplete_answer_returns_positions_and_remaining_count(self) -> None:
        repository = _GameRepository("#A1B2C3")
        submission = GameService(repository).submit_answer(
            "game-id", 1, "#A3B2C1"
        )

        self.assertEqual(submission.game_id, "game-id")
        self.assertEqual(submission.result, "BLOW")
        self.assertIsNone(submission.color_code)
        self.assertEqual(submission.hit_positions, [0, 2, 3, 4])
        self.assertEqual(submission.blow_positions, [1, 5])
        self.assertEqual(submission.remaining_answers, 9)

    def test_correct_answer_returns_solution_and_remaining_count(self) -> None:
        repository = _GameRepository("#A1B2C3")
        submission = GameService(repository).submit_answer(
            "game-id", 1, "#A1B2C3"
        )

        self.assertEqual(submission.color_code, "#A1B2C3")
        self.assertEqual(submission.result, "HIT")
        self.assertIsNone(submission.hit_positions)
        self.assertIsNone(submission.blow_positions)
        self.assertEqual(submission.remaining_answers, 9)

    def test_final_incorrect_answer_returns_solution(self) -> None:
        repository = _GameRepository("#A1B2C3")
        for index in range(1, 10):
            answer = _Answer(index, index, "#FFFFFF", "MISS")
            repository.answers.append(answer)

        submission = GameService(repository).submit_answer(
            "game-id", 10, "#000000"
        )

        self.assertEqual(submission.color_code, "#A1B2C3")
        self.assertEqual(submission.result, "MISS")
        self.assertIsNone(submission.hit_positions)
        self.assertIsNone(submission.blow_positions)
        self.assertEqual(submission.remaining_answers, 0)

    def test_rejects_answer_count_out_of_sequence(self) -> None:
        service = GameService(_GameRepository("#A1B2C3"))

        with self.assertRaises(AnswerCountMismatchError):
            service.submit_answer("game-id", 2, "#FFFFFF")


if __name__ == "__main__":
    unittest.main()