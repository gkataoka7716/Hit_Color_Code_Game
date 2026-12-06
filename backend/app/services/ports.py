from typing import Protocol


class RepositoryError(Exception):
    pass


class GameRecord(Protocol):
    answer: str


class AnswerRecord(Protocol):
    id: int
    index: int
    color: str
    result: str


class GameRepositoryPort(Protocol):
    def create_game(self, game_id: str, answer: str) -> None: ...

    def get_game(self, game_id: str) -> GameRecord | None: ...

    def get_game_for_update(self, game_id: str) -> GameRecord | None: ...

    def get_latest_answer(self, game_id: str) -> AnswerRecord | None: ...

    def create_answer(
        self,
        game_id: str,
        index: int,
        color: str,
        result: str,
    ) -> AnswerRecord: ...

    def rollback(self) -> None: ...