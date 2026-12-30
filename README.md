# Help-Desk-Assistant

A web-based help desk ticket management system built using FastAPI, Next.js, and PostgreSQL.

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Role-based access control
- Three user roles: Customer, Agent, Admin
- Ticket creation and management
- Ticket assignment by Admin
- Ticket status updates
- Persistent ticket comments
- User activation and deactivation
- Admin dashboard
- PostgreSQL database
- Alembic database migrations

## Technology Stack

### Backend
- Python
- FastAPI
- SQLModel
- PostgreSQL
- Alembic
- PyJWT
- pwdlib (Argon2 password hashing)

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

## Project Structure

```text
Help-Desk-Assistant/
│
├── frontend/
│   ├── app/
│   ├── public/
│   └── package.json
│
├── migrations/
├── venv/
├── main.py
├── database.py
├── security.py
├── requirements.txt
├── alembic.ini
├── create_admin.py
└── README.md
```

## Local Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Help-Desk-Assistant
```

### 2. Create and activate virtual environment

```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install backend dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Configure these variables in your environment:

- DATABASE_URL
- JWT_SECRET_KEY

Never upload real secrets to GitHub.

### 5. Run database migrations

```bash
alembic upgrade head
```

### 6. Start backend

```bash
uvicorn main:app --reload
```

Backend: http://localhost:8000

API documentation: http://localhost:8000/docs

### 7. Start frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000

## User Roles

| Role | Permissions |
|---|---|
| Customer |