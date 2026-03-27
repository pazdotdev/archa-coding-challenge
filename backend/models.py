from typing import Optional

from sqlmodel import SQLModel, Field, UniqueConstraint


class ExpenseCategory(SQLModel, table=True):
    __tablename__ = "expense_categories"
    __table_args__ = (UniqueConstraint("name", name="uq_category_name"),)

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(min_length=1)
    is_active: bool = True


class ExpenseCode(SQLModel, table=True):
    __tablename__ = "expense_codes"
    __table_args__ = (UniqueConstraint("category_id", "code", name="uq_category_code"),)

    id: Optional[int] = Field(default=None, primary_key=True)
    category_id: int = Field(foreign_key="expense_categories.id")
    code: str = Field(min_length=1)
    description: Optional[str] = None
    is_active: bool = True
