from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db.models import Answer, Game
from app.services.ports import RepositoryError


class GameRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    @contextmanager
    def _handle_db_errors(self) -> Iterator[None]:
        try:
            yield
        except SQLAlchemyError:
            self.db.rollback()
            raise RepositoryError from None

    def create_game(self, game_id: str, answer: str) -> None:
        game = Game(game_id=game_id, answer=answer)
        with self._handle_db_errors():
            self.db.add(game)
            self.db.commit()

    def get_game(self, game_id: str) -> Game | None:
        with self._handle_db_errors():
            game = (
                self.db.query(Game)
                .filter(Game.game_id == game_id)
                .one_or_none()
            )
        return game

    def get_game_for_update(self, game_id: str) -> Game | None:
        with self._handle_db_errors():
            game = (
                self.db.query(Game)
                .filter(Game.game_id == game_id)
                .with_for_update()
                .one_or_none()
            )
        return game

    def get_latest_answer(self, game_id: str) -> Answer | None:
        with self._handle_db_errors():
            answer = (
                self.db.query(Answer)
                .filter(Answer.game_id == game_id)
                .order_by(Answer.index.desc())
                .first()
            )
        return answer

    def create_answer(
        self,
        game_id: str,
        index: int,
        color: str,
        result: str,
    ) -> Answer:
        answer = Answer(
            game_id=game_id,
            index=index,
            color=color,
            result=result,
        )
        with self._handle_db_errors():
            self.db.add(answer)
            self.db.commit()
            self.db.refresh(answer)
        return answer

    def rollback(self) -> None:
        self.db.rollback()