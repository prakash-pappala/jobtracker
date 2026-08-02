from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, date
import psycopg2
import psycopg2.extras
import os
from dotenv import load_dotenv
from passlib.context import CryptContext
from jose import jwt, JWTError

load_dotenv()

app = FastAPI(title="Job Application Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

SECRET_KEY = os.getenv("SECRET_KEY", "changethisinproduction")
ALGORITHM = "HS256"
DATABASE_URL = os.getenv("DATABASE_URL")


def get_db():
    conn = psycopg2.connect(DATABASE_URL)
    try:
        yield conn
    finally:
        conn.close()


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_token(user_id: int) -> str:
    return jwt.encode({"sub": str(user_id)}, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    conn=Depends(get_db),
):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload["sub"])
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, email, name FROM users WHERE id = %s", (user_id,))
    user = cur.fetchone()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# --- Pydantic models ---

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ApplicationCreate(BaseModel):
    company: str
    role: str
    status: Optional[str] = "applied"
    location: Optional[str] = None
    url: Optional[str] = None
    notes: Optional[str] = None
    applied_date: Optional[date] = None


class ApplicationUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None
    location: Optional[str] = None
    url: Optional[str] = None
    notes: Optional[str] = None
    applied_date: Optional[date] = None


# --- Auth routes ---

@app.post("/register")
def register(body: RegisterRequest, conn=Depends(get_db)):
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id FROM users WHERE email = %s", (body.email,))
    if cur.fetchone():
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = hash_password(body.password)
    cur.execute(
        "INSERT INTO users (email, password_hash, name) VALUES (%s, %s, %s) RETURNING id",
        (body.email, hashed, body.name),
    )
    user_id = cur.fetchone()["id"]
    conn.commit()
    token = create_token(user_id)
    return {"token": token, "name": body.name}


@app.post("/login")
def login(body: LoginRequest, conn=Depends(get_db)):
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, password_hash, name FROM users WHERE email = %s", (body.email,))
    user = cur.fetchone()
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_token(user["id"])
    return {"token": token, "name": user["name"]}


# --- Application routes ---

@app.get("/applications")
def get_applications(current_user=Depends(get_current_user), conn=Depends(get_db)):
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        "SELECT * FROM applications WHERE user_id = %s ORDER BY created_at DESC",
        (current_user["id"],),
    )
    return cur.fetchall()


@app.post("/applications", status_code=201)
def create_application(
    body: ApplicationCreate,
    current_user=Depends(get_current_user),
    conn=Depends(get_db),
):
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        """
        INSERT INTO applications (user_id, company, role, status, location, url, notes, applied_date)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING *
        """,
        (
            current_user["id"],
            body.company,
            body.role,
            body.status,
            body.location,
            body.url,
            body.notes,
            body.applied_date,
        ),
    )
    app_row = cur.fetchone()
    conn.commit()
    return app_row


@app.patch("/applications/{app_id}")
def update_application(
    app_id: int,
    body: ApplicationUpdate,
    current_user=Depends(get_current_user),
    conn=Depends(get_db),
):
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        "SELECT id FROM applications WHERE id = %s AND user_id = %s",
        (app_id, current_user["id"]),
    )
    if not cur.fetchone():
        raise HTTPException(status_code=404, detail="Application not found")

    fields = {k: v for k, v in body.dict().items() if v is not None}
    if not fields:
        raise HTTPException(status_code=400, detail="No fields to update")

    fields["updated_at"] = datetime.utcnow()
    set_clause = ", ".join(f"{k} = %s" for k in fields)
    values = list(fields.values()) + [app_id]

    cur.execute(
        f"UPDATE applications SET {set_clause} WHERE id = %s RETURNING *",
        values,
    )
    updated = cur.fetchone()
    conn.commit()
    return updated


@app.delete("/applications/{app_id}", status_code=204)
def delete_application(
    app_id: int,
    current_user=Depends(get_current_user),
    conn=Depends(get_db),
):
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        "SELECT id FROM applications WHERE id = %s AND user_id = %s",
        (app_id, current_user["id"]),
    )
    if not cur.fetchone():
        raise HTTPException(status_code=404, detail="Application not found")

    cur.execute("DELETE FROM applications WHERE id = %s", (app_id,))
    conn.commit()


@app.get("/stats")
def get_stats(current_user=Depends(get_current_user), conn=Depends(get_db)):
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        """
        SELECT status, COUNT(*) as count
        FROM applications
        WHERE user_id = %s
        GROUP BY status
        """,
        (current_user["id"],),
    )
    rows = cur.fetchall()
    stats = {"applied": 0, "interview": 0, "offer": 0, "rejected": 0}
    for row in rows:
        stats[row["status"]] = row["count"]
    stats["total"] = sum(stats.values())
    return stats


@app.get("/health")
def health():
    return {"status": "ok"}
