from fastapi import APIRouter
from sqlmodel import select

from backend.database import SessionDep, get_or_404, save, check_category_name_unique, check_code_unique
from backend.models import ExpenseCategory, ExpenseCode
from backend.schemas import (
    CategoryCreate,
    CategoryRead,
    CategoryUpdate,
    CodeCreate,
    CodeRead,
    CodeUpdate,
)

router = APIRouter()


# --- Categories ---

@router.get("/categories", response_model=list[CategoryRead])
def get_categories(session: SessionDep):
    return session.exec(select(ExpenseCategory)).all()


@router.post("/categories", response_model=CategoryRead, status_code=201)
def create_category(body: CategoryCreate, session: SessionDep):
    check_category_name_unique(session, body.name)
    return save(session, ExpenseCategory.model_validate(body))


@router.put("/categories/{category_id}", response_model=CategoryRead)
def update_category(category_id: int, body: CategoryUpdate, session: SessionDep):
    category = get_or_404(session, ExpenseCategory, category_id, "Category not found")
    if body.name is not None:
        check_category_name_unique(session, body.name, exclude_id=category_id)
    category.sqlmodel_update(body.model_dump(exclude_unset=True))
    return save(session, category)


# --- Expense Codes ---

@router.get("/categories/{category_id}/codes", response_model=list[CodeRead])
def get_codes(category_id: int, session: SessionDep):
    get_or_404(session, ExpenseCategory, category_id, "Category not found")
    return session.exec(
        select(ExpenseCode).where(ExpenseCode.category_id == category_id)
    ).all()


@router.post("/categories/{category_id}/codes", response_model=CodeRead, status_code=201)
def create_code(category_id: int, body: CodeCreate, session: SessionDep):
    get_or_404(session, ExpenseCategory, category_id, "Category not found")
    check_code_unique(session, category_id, body.code)
    return save(session, ExpenseCode(category_id=category_id, **body.model_dump()))


@router.put("/codes/{code_id}", response_model=CodeRead)
def update_code(code_id: int, body: CodeUpdate, session: SessionDep):
    code = get_or_404(session, ExpenseCode, code_id, "Code not found")
    code.sqlmodel_update(body.model_dump(exclude_unset=True))
    return save(session, code)
