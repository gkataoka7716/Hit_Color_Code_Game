from dataclasses import dataclass

import pytest

from app.services.games import (
    AnswerCountMismatchError,
    GameCompletedError,
    GameNotFoundError,
    GameService,
    _judge_color,
)


@dataclass
class _Game:
    answer: str


@dataclass
class _Answer:
    id: int
    index: int
    color: str
    result: str


class _GameRepository:
    def __init__(self, answer: str) -> None:
        self.game = _Game(answer)
        self.answers: list[_Answer] = []
        self.rolled_back = False

    def create_game(self, game_id: str, answer: str) -> None:
        self.game = _Game(answer)

    def get_game_for_update(self, game_id: str) -> _Game:
        return self.game

    def get_game(self, game_id: str) -> _Game:
        return self.game

    def get_latest_answer(self, game_id: str) -> _Answer | None:
        return self.answers[-1] if self.answers else None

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
        self.rolled_back = True


def test_get_color_code_returns_stored_answer() -> None:
    service = GameService(_GameRepository("#A1B2C3"))

    assert service.get_color_code("game-id") == "#A1B2C3"


@pytest.mark.parametrize(
    ("guess", "answer", "expected_hits", "expected_blows"),
    [
        ("#A3B2C1", "#A1B2C3", [0, 2, 3, 4], [1, 5]),
        ("#A1B2C3", "#A1B2C3", [0, 1, 2, 3, 4, 5], []),
        ("#FFFFFF", "#A1B2C3", [], []),
        ("#A1A1A1", "#A1B2C3", [0, 1], []),
        ("#A1A1A1", "#A1A1B1", [0, 1, 2, 3, 5], []),
        ("#A1B1C1", "#C1A1B1", [1, 3, 5], [0, 2, 4]),
    ],
)
def test_judge_color(
    guess: str,
    answer: str,
    expected_hits: list[int],
    expected_blows: list[int],
) -> None:
    assert _judge_color(guess, answer) == (expected_hits, expected_blows)


@pytest.mark.parametrize(
    ("guess", "expected_result", "expected_hits", "expected_blows"),
    [
        ("#A3B2C1", "BLOW", [0, 2, 3, 4], [1, 5]),
        ("#A1B2C3", "HIT", None, None),
        ("#FFFFFF", "MISS", [], []),
    ],
)
def test_submit_answer_returns_result(
    guess: str,
    expected_result: str,
    expected_hits: list[int] | None,
    expected_blows: list[int] | None,
) -> None:
    repository = _GameRepository("#A1B2C3")

    submission = GameService(repository).submit_answer("game-id", 1, guess)

    assert submission.game_id == "game-id"
    assert submission.result == expected_result
    assert submission.hit_positions == expected_hits
    assert submission.blow_positions == expected_blows
    assert submission.remaining_answers == 9
    assert submission.color_code == (
        "#A1B2C3" if expected_result == "HIT" else None
    )


def test_final_incorrect_answer_returns_solution() -> None:
    repository = _GameRepository("#A1B2C3")
    for index in range(1, 10):
        repository.answers.append(_Answer(index, index, "#FFFFFF", "MISS"))

    submission = GameService(repository).submit_answer(
        "game-id", 10, "#000000"
    )

    assert submission.color_code == "#A1B2C3"
    assert submission.result == "MISS"
    assert submission.hit_positions is None
    assert submission.blow_positions is None
    assert submission.remaining_answers == 0


def test_rejects_answer_count_out_of_sequence() -> None:
    repository = _GameRepository("#A1B2C3")

    with pytest.raises(AnswerCountMismatchError):
        GameService(repository).submit_answer("game-id", 2, "#FFFFFF")

    assert repository.rolled_back


def test_rejects_answer_after_hit() -> None:
    repository = _GameRepository("#A1B2C3")
    repository.answers.append(_Answer(1, 1, "#A1B2C3", "HIT"))

    with pytest.raises(GameCompletedError):
        GameService(repository).submit_answer("game-id", 2, "#A1B2C3")

    assert repository.rolled_back


def test_rejects_answer_for_missing_game() -> None:
    repository = _GameRepository("#A1B2C3")
    repository.game = None  # type: ignore[assignment]

    with pytest.raises(GameNotFoundError):
        GameService(repository).submit_answer("game-id", 1, "#A1B2C3")