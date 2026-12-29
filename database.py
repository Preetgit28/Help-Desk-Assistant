from sqlmodel import SQLModel, Field ,create_engine
import os

class TicketCreate(SQLModel):
    title: str = Field(min_length=1, max_length=100)
    description:str

class TicketUpdate(SQLModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None
    status: str | None = None

class Ticket(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    description: str
    status: str = Field(default="open")

    
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

def create_tables():
    SQLModel.metadata.create_all(engine)