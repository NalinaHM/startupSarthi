"""Pydantic request and response schemas for InsightIQ."""

from __future__ import annotations

from typing import Any, Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

TxType = Literal["revenue", "expense"]
TxStatus = Literal["cleared", "pending"]
MemberRole = Literal["owner", "admin", "viewer"]


# --- Authentication Schemas ---

class UserRegister(BaseModel):
    """Payload to register a new founder account and initial startup workspace."""

    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=128)
    full_name: str = Field(..., min_length=1, max_length=100)
    startup_name: Optional[str] = Field(default=None, max_length=120)
    currency: Optional[str] = Field(default="USD", max_length=10)
    starting_cash: Optional[float] = Field(default=0.0, ge=0.0)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if "@" not in cleaned or "." not in cleaned:
            raise ValueError("Invalid email address format.")
        return cleaned

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Full name cannot be blank.")
        return cleaned


class UserLogin(BaseModel):
    """Payload to authenticate an existing user."""

    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.strip().lower()


class UserProfile(BaseModel):
    """Public user identity model."""

    id: int
    email: str
    full_name: str
    created_at: str


class WorkspaceResponse(BaseModel):
    """Workspace metadata and role for the current user."""

    id: int
    name: str
    currency: str
    starting_cash: float
    role: str
    created_at: str
    updated_at: str


class WorkspaceCreate(BaseModel):
    """Payload to create an additional startup workspace."""

    name: str = Field(..., min_length=1, max_length=120)
    currency: str = Field(default="USD", min_length=1, max_length=10)
    starting_cash: float = Field(default=0.0, ge=0.0)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Workspace name cannot be blank.")
        return cleaned


class WorkspaceUpdate(BaseModel):
    """Payload to update startup workspace configuration."""

    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    currency: Optional[str] = Field(default=None, min_length=1, max_length=10)
    starting_cash: Optional[float] = Field(default=None, ge=0.0)


class TokenResponse(BaseModel):
    """Auth response returning JWT access token and user/workspace context."""

    access_token: str
    token_type: str = "bearer"
    user: UserProfile
    active_workspace: WorkspaceResponse


# --- Transaction & Ledger Schemas ---

class TransactionCreate(BaseModel):
    """Payload to create or update a revenue/expense record."""

    tx_date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    tx_type: TxType
    category: str = Field(..., min_length=1, max_length=64)
    amount: float = Field(..., gt=0.0)
    description: str = Field(default="", max_length=240)
    status: TxStatus = "cleared"

    @field_validator("category")
    @classmethod
    def clean_category(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Category cannot be blank.")
        return cleaned

    @field_validator("description")
    @classmethod
    def clean_description(cls, value: str) -> str:
        return value.strip()


class InsightQuestion(BaseModel):
    """Natural-language founder question grounded in calculated KPIs."""

    question: str = Field(..., min_length=2, max_length=500)
    month: Optional[str] = Field(default=None, pattern=r"^\d{4}-\d{2}$")
