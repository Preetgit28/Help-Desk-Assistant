from getpass import getpass
from sqlmodel import Session, select
from database import engine, User
from security import hash_password


name = input("Enter admin name: ")
email = input("Enter admin email: ")
password = getpass("Enter admin password: ")

with Session(engine) as session:

    statement = select(User).where(User.email == email)
    existing_user = session.exec(statement).first()

    if existing_user:
        print("This email is already registered.")
    else:
        admin = User(
            name=name,
            email=email,
            hashed_password=hash_password(password),
            role="admin"
        )

        session.add(admin)
        session.commit()

        print("Admin account created successfully!")