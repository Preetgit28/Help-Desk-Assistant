from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import create_tables, engine, TicketUpdate, Ticket, TicketCreate 
from sqlmodel import Session, select

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    yield

app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcome to the FastAPI application!"}

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/tickets", status_code=201)
def create_ticket(ticket: TicketCreate):
    with Session(engine) as session:
        db_ticket = Ticket.model_validate(ticket)
        session.add(db_ticket)
        session.commit()
        session.refresh(db_ticket)
        return db_ticket


@app.get("/tickets")
def get_tickets():
    with Session(engine) as session:
        statement = select(Ticket)

        tickets = session.exec(statement).all()
        return tickets


@app.get("/tickets/{ticket_id}")
def get_ticket(ticket_id: int):
    with Session(engine) as session:
        ticket = session.get(Ticket, ticket_id)

        if not ticket:
            raise HTTPException(status_code=404, detail="Ticket not found")
        return ticket


@app.patch("/tickets/{ticket_id}")
def update_ticket(ticket_id: int, ticket_update: TicketUpdate):
    with Session(engine) as session:
        ticket = session.get(Ticket, ticket_id)

        if not ticket:
            raise HTTPException(status_code=404, detail="Ticket not found")

        for key, value in ticket_update.dict(exclude_unset=True).items():
            setattr(ticket, key, value)

        session.add(ticket)
        session.commit()
        session.refresh(ticket)
        return ticket