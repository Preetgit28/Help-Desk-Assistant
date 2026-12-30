from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import OAuth2PasswordBearer
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import engine, PasswordChange, Comment, CommentCreate, TicketUpdate, UserLogin, UserCreate, Ticket, TicketCreate, User
from sqlmodel import Session, select
from security import hash_password, verify_access_token, verify_password, create_access_token


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")
def get_current_user(token: str = Depends(oauth2_scheme)):
    user_id = verify_access_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    with Session(engine) as session:
        user = session.get(User, user_id)

        if user is None or not user.is_active:
            raise HTTPException(
                status_code=401,
                detail="User not found or inactive"
            )

        return user

def require_role(allowed_roles: list[str]):
    def role_checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to perform this action"
            )

        return current_user

    return role_checker


@asynccontextmanager
async def lifespan(app: FastAPI):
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
def create_ticket(ticket: TicketCreate, current_user: User = Depends(get_current_user)):
    with Session(engine) as session:
        db_ticket = Ticket.model_validate(ticket)
        db_ticket.created_by = current_user.id
        db_ticket.assigned_to = None
        session.add(db_ticket)
        session.commit()
        session.refresh(db_ticket)
        return db_ticket


@app.get("/tickets")
def get_tickets(current_user: User = Depends(get_current_user)):
    with Session(engine) as session:
        if current_user.role == "admin":
            statement = select(Ticket)
        elif current_user.role == "agent":
            statement = select(Ticket).where(Ticket.assigned_to == current_user.id)
        else:
            statement = select(Ticket).where(Ticket.created_by == current_user.id)
        tickets = session.exec(statement).all()
        return tickets


@app.get("/tickets/{ticket_id}")
def get_ticket(
    ticket_id: int,
    current_user: User = Depends(get_current_user)
):
    with Session(engine) as session:

        ticket = session.get(Ticket, ticket_id)

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        if current_user.role == "admin":
            return ticket

        if current_user.role == "agent":
            if ticket.assigned_to != current_user.id:
                raise HTTPException(
                    status_code=404,
                    detail="Ticket not found"
                )

        elif ticket.created_by != current_user.id:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        return ticket


@app.patch("/tickets/{ticket_id}")
def update_ticket(ticket_id: int, ticket_update: TicketUpdate, current_user: User = Depends(require_role(["agent", "admin"]))):
    with Session(engine) as session:
        ticket = session.get(Ticket, ticket_id)

        if not ticket:
            raise HTTPException(status_code=404, detail="Ticket not found")

        if (current_user.role == "agent" and ticket.assigned_to != current_user.id):
            raise HTTPException(
                status_code = 403,
                detail = "You can only update tickets assigned to you"
            )
        
        for key, value in ticket_update.model_dump(exclude_unset=True).items():
            setattr(ticket, key, value)

        session.add(ticket)
        session.commit()
        session.refresh(ticket)
        return ticket

@app.post("/register", status_code=201)
def register_user(user_data: UserCreate):
    with Session(engine) as session:

        statement = select(User).where(User.email == user_data.email)
        existing_user = session .exec(statement).first()

        if existing_user:
            raise HTTPException(
                status_code=409,
                detail="Email Already registered. Please use another email address."
            )

        hashed_password = hash_password(user_data.password)

        new_user = User(
            name=user_data.name,
            email=user_data.email,
            hashed_password=hashed_password
        )

        session.add(new_user)
        session.commit()
        session.refresh(new_user)

        return {
            "message": "User registered successfully",
            "user_id": new_user.id,
            "name": new_user.name,
            "email": new_user.email
        }

@app.post("/login")
def login_user(user_data: UserLogin):
    with Session(engine) as session:

        statement = select(User).where(User.email == user_data.email)
        user = session.exec(statement).first()

        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        password_is_correct = verify_password(
            user_data.password,
            user.hashed_password
        )

        if not password_is_correct:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        if not user.is_active:
            raise HTTPException(
                status_code=403,
                detail="Your account is inactive. Contact the administrator."
            )
        
        access_token = create_access_token(user.id)
        return {
            "message": "Login successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }

@app.post("/logout")
def logout_user(
    current_user: User = Depends(get_current_user)
):
    return {
        "message": "Logout successful. Please remove your access token."
    }

@app.post("/change-password")
def change_password(
    password_data: PasswordChange,
    current_user: User = Depends(get_current_user)
):
    with Session(engine) as session:
        user = session.get(User, current_user.id)

        if not verify_password(
            password_data.current_password,
            user.hashed_password
        ):
            raise HTTPException(
                status_code=400,
                detail="Current password is incorrect"
            )

        user.hashed_password = hash_password(
            password_data.new_password
        )

        session.add(user)
        session.commit()

        return {
            "message": "Password changed successfully"
        }

@app.get("/users/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": current_user.is_active
    }


@app.get("/admin/users")
def get_all_users(
    current_user: User = Depends(require_role(["admin"]))
):
    with Session(engine) as session:
        statement = select(User)
        users = session.exec(statement).all()

        return [
            {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "is_active": user.is_active
            }
            for user in users
        ]

@app.get("/admin/agents")
def get_all_agents(
    current_user: User = Depends(require_role(["admin"]))
):
    with Session(engine) as session:
        statement = select(User).where(
            User.role == "agent",
            User.is_active == True
        )

        agents = session.exec(statement).all()

        return [
            {
                "id": agent.id,
                "name": agent.name,
                "email": agent.email
            }
            for agent in agents
        ]

@app.patch("/admin/users/{user_id}/deactivate")
def deactivate_user(
    user_id: int,
    current_user: User = Depends(require_role(["admin"]))
):
    with Session(engine) as session:
        user = session.get(User, user_id)

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        if user.id == current_user.id:
            raise HTTPException(
                status_code=400,
                detail="You cannot deactivate your own account."
            )

        if user.role == "admin" and user.is_active:
            statement = select(User).where(
                User.role == "admin",
                User.is_active == True
            )

            active_admins = session.exec(statement).all()

            if len(active_admins) == 1:
                raise HTTPException(
                    status_code=400,
                    detail="Cannot deactivate the last active administrator."
                )

        user.is_active = False

        session.add(user)
        session.commit()

        return {
            "message": "User deactivated successfully",
            "user_id": user.id
        }

@app.patch("/admin/users/{user_id}/activate")
def activate_user(
    user_id: int,
    current_user: User = Depends(require_role(["admin"]))
):
    with Session(engine) as session:
        user = session.get(User, user_id)

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        user.is_active = True

        session.add(user)
        session.commit()

        return {
            "message": "User activated successfully",
            "user_id": user.id
        }

@app.patch("/tickets/{ticket_id}/assign")
def assign_ticket(
    ticket_id: int,
    agent_id: int,
    current_user: User = Depends(require_role(["admin"]))
):
    with Session(engine) as session:

        ticket = session.get(Ticket, ticket_id)

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        agent = session.get(User, agent_id)

        if not agent or agent.role != "agent" or not agent.is_active:
            raise HTTPException(
                status_code=400,
                detail="Invalid or inactive agent ID"
            )

        ticket.assigned_to = agent.id

        session.add(ticket)
        session.commit()
        session.refresh(ticket)

        return {
            "message": "Ticket assigned successfully",
            "ticket_id": ticket.id,
            "assigned_to": ticket.assigned_to
        }

@app.post("/tickets/{ticket_id}/comments", status_code=201)
def create_comment(
    ticket_id: int,
    comment_data: CommentCreate,
    current_user: User = Depends(require_role(["customer", "agent", "admin"]))
):
    with Session(engine) as session:

        ticket = session.get(Ticket, ticket_id)

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        if current_user.role == "customer":
            if ticket.created_by != current_user.id:
                raise HTTPException(
                    status_code=404,
                    detail="Ticket not found"
                )

        elif current_user.role == "agent":
            if ticket.assigned_to != current_user.id:
                raise HTTPException(
                    status_code=404,
                    detail="Ticket not found"
                )

        new_comment = Comment(
            content=comment_data.content,
            ticket_id=ticket_id,
            user_id=current_user.id
        )

        session.add(new_comment)
        session.commit()
        session.refresh(new_comment)

        return new_comment

@app.get("/tickets/{ticket_id}/comments")
def get_comments(
    ticket_id: int,
    current_user: User = Depends(require_role(["customer", "agent", "admin"]))):
    with Session(engine) as session:

        ticket = session.get(Ticket, ticket_id)

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        if current_user.role == "customer":
            if ticket.created_by != current_user.id:
                raise HTTPException(
                    status_code=404,
                    detail="Ticket not found"
                )

        elif current_user.role == "agent":
            if ticket.assigned_to != current_user.id:
                raise HTTPException(
                    status_code=404,
                    detail="Ticket not found"
                )

        statement = select(Comment).where(
            Comment.ticket_id == ticket_id
        )

        comments = session.exec(statement).all()

        return [
        {
            "id": comment.id,
            "content": comment.content,
            "ticket_id": comment.ticket_id,
            "user_id": comment.user_id,
            "user_name": session.get(User, comment.user_id).name,
            "created_at": comment.created_at
        }
        for comment in comments
]