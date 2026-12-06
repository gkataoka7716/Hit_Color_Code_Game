from app.api.routes import games, health
from fastapi import APIRouter

api_router = APIRouter()
api_router.include_router(games.router)
api_router.include_router(health.router)
