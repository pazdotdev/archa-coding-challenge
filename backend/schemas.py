from typing import Optional

from pydantic import field_validator
from sqlmodel import SQLModel, Field


class CategoryBase(SQLModel):
    @field_validator("name", mode="before", check_fields=False)
    @classmethod
    def strip_name(cls, v: str | None) -> str | None:
        if v is not None:
            return v.strip()
        return v


class CategoryCreate(CategoryBase):
    name: str = Field(min_length=1)
    is_active: bool = True


class CategoryUpdate(CategoryBase):
    name: Optional[str] = Field(default=None, min_length=1)
    is_active: Optional[bool] = None


class CategoryRead(SQLModel):
    id: int
    name: str
    is_active: bool


class CodeBase(SQLModel):
    @field_validator("code", "description", mode="before", check_fields=False)
    @classmethod
    def strip_fields(cls, v: str | None) -> str | None:
        if v is not None:
            return v.strip()
        return v


class CodeCreate(CodeBase):
    code: str = Field(min_length=1)
    description: Optional[str] = None
    is_active: bool = True


class CodeUpdate(CodeBase):
    description: Optional[str] = None
    is_active: Optional[bool] = None


class CodeRead(SQLModel):
    id: int
    category_id: int
    code: str
    description: Optional[str] = None
    is_active: bool
