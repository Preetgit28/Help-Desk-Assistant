from sqlmodel import SQLModel, Field ,create_engine
from datetime import datetime, timezone
import os
from typing import Literal

class TicketCreate(SQLModel):
    title: str = Field(min_length=1, max_length=100)
    description:str

class CommentCreate(SQLModel):
    content: str = Field(min_length = 1)

class UserCreate(SQLModel):
    name: str
    email: str
    password: str = Field(min_length=8)

class UserLogin(SQLModel):
    email: str
    password: str

class TicketUpdate(SQLModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None
    status: Literal["open", "in_progress", "closed"] | None = None

class Ticket(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    description: str
    status: str = Field(default="open")
    created_by: int | None = Field(default= None, foreign_key="user.id")
    assigned_to: int | None = Field(default=None, foreign_key="user.id")

class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    email: str = Field(unique=True, index=True)
    hashed_password: str
    role: str = Field(default="customer")
    is_active: bool = Field(default=True)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

class PasswordChange(SQLModel):
    current_password: str
    new_password: str = Field(min_length=8)

class Comment(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    content: str
    ticket_id: int = Field(foreign_key="ticket.id")
    user_id: int = Field(foreign_key="user.id")
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

def create_tables():
    SQLModel.metadata.create_all(engine)