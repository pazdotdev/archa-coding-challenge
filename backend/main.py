from contextlib import asynccontextmanager
from sqlalchemy import Engine
from sqlmodel import SQLModel, Session

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database import engine
from backend.routes import router
from backend.seed import seed_db


def create_app(eng: Engine = engine, seed: bool = True) -> FastAPI:
    @asynccontextmanager
    async def lifespan(_: FastAPI):
        SQLModel.metadata.create_all(eng)
        if seed:
            with Session(eng) as session:
                seed_db(session)
        yield

    app = FastAPI(lifespan=lifespan)
    app.state.engine = eng
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(router)
    return app


app = create_app()
