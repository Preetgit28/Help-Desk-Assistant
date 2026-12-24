from sqlmodel import SQLModel, create_engine

class Ticket(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    description: str
    status: str = "open"

engine = create_engine("sqlite:///tickets.db")

def create_tables():
    SQLModel.metadata.create_all(engine)