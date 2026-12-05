from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException

from app.api.router import api_router
from app.db.models import Game
from app.db.session import engine


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    Game.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="MyApp API", lifespan=lifespan)
app.include_router(api_router)


@app.get("/")
def read_root() -> dict[str, str]:
    response = {"message": "MyApp API is running"}
    return response


@app.api_route(
    "/{path:path}",
    methods=["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    include_in_schema=False,
)
async def catch_all(path: str) -> None:
    raise HTTPException(status_code=404, detail="Not Found")
