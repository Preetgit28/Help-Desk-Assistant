from getpass import getpass
from sqlmodel import Session, select
from database import engine, User
from security import hash_password

name = input("Enter agent name: ")
email = input("Enter agent email: ")
password = getpass("Enter agent password: ")

with Session(engine) as session:
    statement = select(User).where(User.email == email)
    existing_user = session.exec(statement).first()

    if existing_user:
        print("This email is already registered.")
    else:
        agent = User(
            name=name,
            email=email,
            hashed_password=hash_password(password),
            role="agent"
        )

        session.add(agent)
        session.commit()

        print("Agent account created successfully!")