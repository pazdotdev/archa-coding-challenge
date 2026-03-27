from typing import Annotated, TypeVar

from fastapi import Depends, HTTPException, Request
from sqlalchemy import create_engine
from sqlmodel import SQLModel, Session, select

from backend.models import ExpenseCategory, ExpenseCode

_T = TypeVar("_T", bound=SQLModel)

DATABASE_URL = "sqlite:///./expense.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})


def get_session(request: Request):
    with Session(request.app.state.engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]



def get_or_404(session: Session, model: type[_T], id: int, detail: str) -> _T:
    instance = session.get(model, id)
    if not instance:
        raise HTTPException(status_code=404, detail=detail)
    return instance


def check_category_name_unique(session: Session, name: str, exclude_id: int | None = None) -> None:
    query = select(ExpenseCategory).where(ExpenseCategory.name == name)
    if exclude_id is not None:
        query = query.where(ExpenseCategory.id != exclude_id)
    if session.exec(query).first():
        raise HTTPException(status_code=400, detail="Category name already exists")


def check_code_unique(session: Session, category_id: int, code: str, exclude_id: int | None = None) -> None:
    query = select(ExpenseCode).where(
        ExpenseCode.category_id == category_id,
        ExpenseCode.code == code,
    )
    if exclude_id is not None:
        query = query.where(ExpenseCode.id != exclude_id)
    if session.exec(query).first():
        raise HTTPException(status_code=400, detail="Code already exists in this category")


def save(session: Session, instance: _T) -> _T:
    session.add(instance)
    session.commit()
    session.refresh(instance)
    return instance
