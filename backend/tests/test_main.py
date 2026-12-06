import asyncio

import pytest
from fastapi import HTTPException

from app.main import catch_all, read_root


def test_read_root_returns_running_message() -> None:
    assert read_root() == {"message": "MyApp API is running"}


def test_unknown_route_returns_not_found() -> None:
    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(catch_all("does-not-exist"))

    assert exc_info.value.status_code == 404
    assert exc_info.value.detail == "Not Found"
