import jwt
import re
import secrets
import asyncio
from datetime import datetime, timezone
from typing import Literal, Optional, List
from zoneinfo import ZoneInfo
from fastapi import Depends, FastAPI, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from database import engine, test_database_connection
from schemas import StudentLogin, StudentRegistration
from eligibility import is_voter_eligible_for_election
from election_time import compute_effective_status, is_voting_open
from auto_scheduler import auto_close_elections_loop
from blockchain import (
    ensure_genesis_block,
    record_vote_and_mine_block,
    verify_chain_integrity,
    simulate_tamper,
    restore_tamper,
    format_timestamp,
)
from security import (
    JWT_ALGORITHM,
    JWT_SECRET_KEY,
    create_access_token,
    hash_password,
    verify_password,
)


class VoterVerificationUpdate(BaseModel):
    verification_status: Literal["verified", "rejected"]


app = FastAPI(
    title="BLOCKVOTE API",
    description="Backend API for the College Voting System",
    version="1.0.0",
)


@app.on_event("startup")
async def start_scheduler():
    asyncio.create_task(auto_close_elections_loop())
    print("[STARTUP] Election auto-close scheduler started (30s interval).")


# ============ ELECTION SCHEMAS ============

class ElectionCreate(BaseModel):
    election_name: str = Field(min_length=1, max_length=150)
    description: Optional[str] = None
    start_date: datetime
    end_date: datetime
    status: Literal["draft", "active", "completed", "cancelled"] = "draft"
    scope_type: Literal["COLLEGE", "DEPARTMENT", "YEAR", "CLASS"] = "COLLEGE"
    scope_value: Optional[str] = Field(None, max_length=50)


class ElectionUpdate(BaseModel):
    election_name: str = Field(min_length=1, max_length=150)
    description: Optional[str] = None
    start_date: datetime
    end_date: datetime
    status: Literal["draft", "active", "completed", "cancelled"]
    scope_type: Literal["COLLEGE", "DEPARTMENT", "YEAR", "CLASS"] = "COLLEGE"
    scope_value: Optional[str] = Field(None, max_length=50)


# ============ AUTH HELPERS ============

security_scheme = HTTPBearer()


def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security_scheme)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id = int(payload.get("sub"))
        role = payload.get("role")
        if role != "admin":
            raise HTTPException(status_code=403, detail="Admin access required.")
        with engine.connect() as connection:
            admin = connection.execute(
                text("SELECT user_id, name, email, role, status FROM users WHERE user_id = :user_id"),
                {"user_id": user_id},
            ).mappings().first()
        if not admin or admin["role"] != "admin":
            raise HTTPException(status_code=403, detail="Admin account not found.")
        if admin["status"] != "active":
            raise HTTPException(status_code=403, detail="Admin account is inactive.")
        return dict(admin)
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    except (TypeError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid token.")


def get_current_voter(credentials: HTTPAuthorizationCredentials = Depends(security_scheme)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id = int(payload.get("sub"))
        role = payload.get("role")
        if role != "voter":
            raise HTTPException(status_code=403, detail="Student voter access required.")
        with engine.connect() as connection:
            voter_user = connection.execute(
                text("""
                    SELECT 
                        u.user_id, u.name, u.email, u.role, u.status,
                        v.voter_id, v.voter_number, v.verification_status,
                        v.college_id, v.department, v.year, v.class_name
                    FROM users u
                    JOIN voters v ON u.user_id = v.user_id
                    WHERE u.user_id = :user_id
                """),
                {"user_id": user_id},
            ).mappings().first()
        if not voter_user:
            raise HTTPException(status_code=404, detail="Voter account not found.")
        if voter_user["status"] != "active":
            raise HTTPException(status_code=403, detail="Your student voter account is inactive.")
        return dict(voter_user)
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    except (TypeError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid token.")


def normalize_election_date(value: datetime):
    india_timezone = ZoneInfo("Asia/Kolkata")
    if value.tzinfo is None:
        return value.replace(tzinfo=india_timezone)
    return value


def get_client_ip(request: Request) -> Optional[str]:
    if request and request.client:
        return request.client.host
    return None


def log_audit_action(connection, user_id: int, action: str, ip_address: Optional[str] = None):
    try:
        connection.execute(
            text("""
                INSERT INTO audit_logs (user_id, action, timestamp, ip_address)
                VALUES (:user_id, :action, NOW(), :ip_address)
            """),
            {"user_id": user_id, "action": action[:255], "ip_address": ip_address[:50] if ip_address else None}
        )
    except Exception as error:
        print("Audit logging error:", error)


# ============ ELECTION ENDPOINTS ============

@app.get("/admin/elections")
def get_all_elections(admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        e.election_id, e.election_name, e.description,
                        e.start_date, e.end_date, e.status,
                        e.scope_type, e.scope_value,
                        COUNT(c.candidate_id) AS candidate_count
                    FROM elections e
                    LEFT JOIN candidates c ON e.election_id = c.election_id
                    GROUP BY e.election_id
                    ORDER BY e.election_id DESC
                """)
            ).mappings().all()

        elections_out = []
        for row in result:
            r = dict(row)
            r["effective_status"] = compute_effective_status(r)
            elections_out.append(r)

        return {
            "message": "Elections fetched successfully.",
            "total_elections": len(result),
            "elections": elections_out
        }
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch elections.")


@app.post("/admin/elections", status_code=201)
def create_election(election: ElectionCreate, admin: dict = Depends(get_current_admin)):
    start_date = normalize_election_date(election.start_date)
    end_date = normalize_election_date(election.end_date)

    if end_date <= start_date:
        raise HTTPException(status_code=400, detail="End date must be later than start date.")
    if not election.election_name.strip():
        raise HTTPException(status_code=400, detail="Election name cannot be empty.")

    scope_type = election.scope_type
    scope_value = (election.scope_value or "").strip() or None
    if scope_type != "COLLEGE" and not scope_value:
        raise HTTPException(status_code=400, detail=f"scope_value required for scope_type={scope_type}")
    if scope_type == "COLLEGE":
        scope_value = None

    try:
        with engine.begin() as connection:
            result = connection.execute(
                text("""
                    INSERT INTO elections (election_name, description, start_date, end_date, status, scope_type, scope_value)
                    VALUES (:election_name, :description, :start_date, :end_date, :status, :scope_type, :scope_value)
                    RETURNING *
                """),
                {
                    "election_name": election.election_name.strip(),
                    "description": election.description,
                    "start_date": start_date,
                    "end_date": end_date,
                    "status": election.status,
                    "scope_type": scope_type,
                    "scope_value": scope_value
                }
            ).mappings().first()
        return {"message": "Election created successfully.", "election": dict(result)}
    except IntegrityError:
        raise HTTPException(status_code=400, detail="Election data violates a database constraint.")
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to create election.")


@app.put("/admin/elections/{election_id}")
def update_election(election_id: int, election: ElectionUpdate, admin: dict = Depends(get_current_admin)):
    start_date = normalize_election_date(election.start_date)
    end_date = normalize_election_date(election.end_date)

    if end_date <= start_date:
        raise HTTPException(status_code=400, detail="End date must be later than start date.")
    if not election.election_name.strip():
        raise HTTPException(status_code=400, detail="Election name cannot be empty.")

    scope_type = election.scope_type
    scope_value = (election.scope_value or "").strip() or None
    if scope_type != "COLLEGE" and not scope_value:
        raise HTTPException(status_code=400, detail=f"scope_value required for scope_type={scope_type}")
    if scope_type == "COLLEGE":
        scope_value = None

    try:
        with engine.begin() as connection:
            result = connection.execute(
                text("""
                    UPDATE elections
                    SET election_name = :election_name, description = :description,
                        start_date = :start_date, end_date = :end_date, status = :status,
                        scope_type = :scope_type, scope_value = :scope_value
                    WHERE election_id = :election_id
                    RETURNING *
                """),
                {
                    "election_id": election_id,
                    "election_name": election.election_name.strip(),
                    "description": election.description,
                    "start_date": start_date,
                    "end_date": end_date,
                    "status": election.status,
                    "scope_type": scope_type,
                    "scope_value": scope_value
                }
            ).mappings().first()
            if not result:
                raise HTTPException(status_code=404, detail="Election not found.")
        return {"message": "Election updated successfully.", "election": dict(result)}
    except HTTPException:
        raise
    except IntegrityError:
        raise HTTPException(status_code=400, detail="Election data violates a database constraint.")
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to update election.")


# ============ CANDIDATES ============

@app.get("/admin/candidates")
def get_admin_candidates(admin=Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            result = connection.execute(text("""
                SELECT c.candidate_id, c.election_id, c.name, c.symbol, c.description, c.status, e.election_name
                FROM candidates c
                JOIN elections e ON c.election_id = e.election_id
                ORDER BY c.candidate_id DESC
            """))
            return [dict(row) for row in result.mappings().all()]
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch candidates.")


class CandidateCreate(BaseModel):
    election_id: int
    name: str = Field(min_length=1, max_length=100)
    symbol: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None


class CandidateUpdate(BaseModel):
    election_id: int
    name: str = Field(min_length=1, max_length=100)
    symbol: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None


class CandidateStatusUpdate(BaseModel):
    status: Literal["active", "disqualified"]


@app.post("/admin/candidates")
def create_candidate(candidate: CandidateCreate, admin=Depends(get_current_admin)):
    name = candidate.name.strip()
    symbol = candidate.symbol.strip()
    if not name or not symbol:
        raise HTTPException(status_code=400, detail="Candidate name and symbol cannot be empty.")
    try:
        with engine.begin() as connection:
            election = connection.execute(
                text("SELECT election_id FROM elections WHERE election_id = :election_id"),
                {"election_id": candidate.election_id}
            ).first()
            if not election:
                raise HTTPException(status_code=404, detail="Election not found.")
            result = connection.execute(
                text("""
                    INSERT INTO candidates (election_id, name, symbol, description)
                    VALUES (:election_id, :name, :symbol, :description)
                    RETURNING candidate_id
                """),
                {"election_id": candidate.election_id, "name": name, "symbol": symbol, "description": candidate.description}
            )
            candidate_id = result.scalar_one()
        return {"message": "Candidate created successfully.", "candidate_id": candidate_id}
    except HTTPException:
        raise
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Unable to create candidate due to a database constraint.")
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database error while creating candidate.")


@app.put("/admin/candidates/{candidate_id}")
def update_candidate(candidate_id: int, candidate: CandidateUpdate, admin=Depends(get_current_admin)):
    name = candidate.name.strip()
    symbol = candidate.symbol.strip()
    if not name or not symbol:
        raise HTTPException(status_code=400, detail="Candidate name and symbol cannot be empty.")
    try:
        with engine.begin() as connection:
            existing = connection.execute(
                text("SELECT candidate_id FROM candidates WHERE candidate_id = :candidate_id"),
                {"candidate_id": candidate_id}
            ).first()
            if not existing:
                raise HTTPException(status_code=404, detail="Candidate not found.")
            election = connection.execute(
                text("SELECT election_id FROM elections WHERE election_id = :election_id"),
                {"election_id": candidate.election_id}
            ).first()
            if not election:
                raise HTTPException(status_code=404, detail="Election not found.")
            existing_votes = connection.execute(
                text("SELECT vote_id FROM votes WHERE candidate_id = :candidate_id LIMIT 1"),
                {"candidate_id": candidate_id}
            ).first()
            if existing_votes:
                raise HTTPException(status_code=409, detail="This candidate already has votes and cannot be edited.")
            connection.execute(
                text("""
                    UPDATE candidates
                    SET election_id = :election_id, name = :name, symbol = :symbol, description = :description
                    WHERE candidate_id = :candidate_id
                """),
                {
                    "election_id": candidate.election_id, "name": name, "symbol": symbol,
                    "description": candidate.description, "candidate_id": candidate_id
                }
            )
        return {"message": "Candidate updated successfully."}
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database error while updating candidate.")


@app.patch("/admin/candidates/{candidate_id}/status")
def update_candidate_status(candidate_id: int, request: CandidateStatusUpdate, admin=Depends(get_current_admin)):
    try:
        with engine.begin() as connection:
            result = connection.execute(
                text("""
                    UPDATE candidates SET status = :status
                    WHERE candidate_id = :candidate_id
                    RETURNING candidate_id, name, symbol, status
                """),
                {"candidate_id": candidate_id, "status": request.status}
            ).mappings().first()
            if not result:
                raise HTTPException(status_code=404, detail="Candidate not found.")
        return {
            "message": "Candidate disqualified successfully." if request.status == "disqualified" else "Candidate reactivated successfully.",
            "candidate": dict(result)
        }
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to update candidate status.")


# ============ CORS ============

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Welcome to BLOCKVOTE Backend!", "status": "Running successfully"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "project": "BLOCKVOTE"}


@app.get("/db-health")
def database_health_check():
    try:
        test_database_connection()
        return {"status": "connected", "database": "blockvote_db", "message": "PostgreSQL connection successful!"}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database connection failed.")


# ============ REGISTRATION / LOGIN ============

@app.post("/register", status_code=status.HTTP_201_CREATED)
def register_student(student: StudentRegistration):
    email = str(student.email).lower()
    password_hash = hash_password(student.password)
    try:
        with engine.begin() as connection:
            existing_email = connection.execute(
                text("SELECT user_id FROM users WHERE email = :email"), {"email": email}
            ).first()
            if existing_email:
                raise HTTPException(status_code=409, detail="This email is already registered.")
            existing_voter = connection.execute(
                text("SELECT voter_id FROM voters WHERE voter_number = :voter_number"),
                {"voter_number": student.voter_number}
            ).first()
            if existing_voter:
                raise HTTPException(status_code=409, detail="This voter number is already registered.")

            user_result = connection.execute(
                text("""
                    INSERT INTO users (name, email, password_hash, role, status)
                    VALUES (:name, :email, :password_hash, 'voter', 'active')
                    RETURNING user_id
                """),
                {"name": student.name, "email": email, "password_hash": password_hash}
            )
            user_id = user_result.scalar_one()

            connection.execute(
                text("""
                    INSERT INTO voters (user_id, voter_number, verification_status, college_id, department, year, class_name)
                    VALUES (:user_id, :voter_number, 'pending', :college_id, :department, :year, :class_name)
                """),
                {
                    "user_id": user_id,
                    "voter_number": student.voter_number,
                    "college_id": student.college_id.strip(),
                    "department": student.department.strip(),
                    "year": student.year.strip(),
                    "class_name": student.class_name.strip()
                }
            )
        return {"message": "Student registered successfully!", "user_id": user_id, "verification_status": "pending"}
    except HTTPException:
        raise
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Email or voter number is already registered.")
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Registration failed due to a database error.")


@app.post("/login")
def login_student(student: StudentLogin):
    email = str(student.email).lower()
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT u.user_id, u.name, u.email, u.password_hash, u.role, u.status,
                           v.voter_id, v.verification_status, v.college_id, v.department, v.year, v.class_name
                    FROM users u
                    JOIN voters v ON u.user_id = v.user_id
                    WHERE LOWER(u.email) = :email
                """),
                {"email": email}
            ).mappings().first()
        if not result or not verify_password(student.password, result["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        if result["status"] != "active":
            raise HTTPException(status_code=403, detail="Your account is inactive. Contact the administrator.")
        access_token = create_access_token(user_id=result["user_id"], role=result["role"])
        return {
            "message": "Login successful!",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "user_id": result["user_id"], "voter_id": result["voter_id"],
                "name": result["name"], "email": result["email"], "role": result["role"],
                "verification_status": result["verification_status"],
                "college_id": result["college_id"], "department": result["department"],
                "year": result["year"], "class_name": result["class_name"]
            }
        }
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Login service is temporarily unavailable.")


@app.post("/admin/login")
def login_admin(admin: StudentLogin):
    email = str(admin.email).lower()
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("SELECT user_id, name, email, password_hash, role, status FROM users WHERE LOWER(email) = :email"),
                {"email": email}
            ).mappings().first()
        if not result or not verify_password(admin.password, result["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        if result["role"] != "admin":
            raise HTTPException(status_code=403, detail="Access denied. Admin account required.")
        if result["status"] != "active":
            raise HTTPException(status_code=403, detail="Admin account is inactive.")
        access_token = create_access_token(user_id=result["user_id"], role=result["role"])
        return {
            "message": "Admin login successful!",
            "access_token": access_token, "token_type": "bearer",
            "user": {"user_id": result["user_id"], "name": result["name"], "email": result["email"], "role": result["role"]}
        }
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Admin login service is temporarily unavailable.")


@app.get("/admin/dashboard/stats")
def get_admin_dashboard_stats(admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            stats = connection.execute(
                text("""
                    SELECT
                        (SELECT COUNT(*) FROM voters) AS total_voters,
                        (SELECT COUNT(*) FROM elections) AS total_elections,
                        (SELECT COUNT(*) FROM candidates) AS total_candidates,
                        (SELECT COUNT(*) FROM votes) AS total_votes
                """)
            ).mappings().first()
        return {"message": "Dashboard statistics fetched successfully.", "admin": admin["name"], "stats": dict(stats)}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch dashboard statistics.")


@app.get("/admin/voters")
def get_registered_voters(admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT v.voter_id, u.user_id, u.name, u.email, v.voter_number, v.verification_status,
                           v.college_id, v.department, v.year, v.class_name
                    FROM voters v
                    JOIN users u ON v.user_id = u.user_id
                    WHERE u.role = 'voter'
                    ORDER BY v.voter_id DESC
                """)
            ).mappings().all()
        return {"message": "Voters fetched successfully.", "total_voters": len(result), "voters": [dict(voter) for voter in result]}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch registered voters.")


@app.patch("/admin/voters/{voter_id}/verification")
def update_voter_verification(voter_id: int, request: VoterVerificationUpdate, raw_request: Request, admin: dict = Depends(get_current_admin)):
    try:
        with engine.begin() as connection:
            result = connection.execute(
                text("""
                    UPDATE voters SET verification_status = :verification_status
                    WHERE voter_id = :voter_id
                    RETURNING voter_id, user_id, voter_number, verification_status
                """),
                {"voter_id": voter_id, "verification_status": request.verification_status}
            ).mappings().first()
            if not result:
                raise HTTPException(status_code=404, detail="Voter not found.")
            log_audit_action(
                connection, admin["user_id"],
                f"VOTER_{request.verification_status.upper()} [voter_id={voter_id}, voter_no={result['voter_number']}]",
                get_client_ip(raw_request)
            )
        return {
            "message": "Voter approved successfully." if request.verification_status == "verified" else "Voter rejected successfully.",
            "voter": dict(result)
        }
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to update voter verification status.")


class EligibilityAssign(BaseModel):
    voter_id: int
    status: Literal["eligible", "suspended"] = "eligible"


class BatchEligibilityAssign(BaseModel):
    voter_ids: List[int]
    status: Literal["eligible", "suspended"] = "eligible"


@app.get("/admin/elections/{election_id}/eligibility")
def get_election_eligibility(election_id: int, admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            election = connection.execute(
                text("SELECT election_id, election_name, description, start_date, end_date, status, scope_type, scope_value FROM elections WHERE election_id = :election_id"),
                {"election_id": election_id}
            ).mappings().first()
            if not election:
                raise HTTPException(status_code=404, detail="Election not found.")
            voters = connection.execute(
                text("""
                    SELECT v.voter_id, u.user_id, u.name, u.email, v.voter_number, v.verification_status,
                           v.college_id, v.department, v.year, v.class_name,
                           ev.election_voter_id,
                           COALESCE(ev.eligibility_status, 'not_assigned') AS eligibility_status,
                           CASE WHEN ev.eligibility_status = 'eligible' THEN TRUE ELSE FALSE END AS is_eligible
                    FROM voters v
                    JOIN users u ON v.user_id = u.user_id
                    LEFT JOIN election_voters ev ON v.voter_id = ev.voter_id AND ev.election_id = :election_id
                    WHERE u.role = 'voter'
                    ORDER BY v.voter_id DESC
                """),
                {"election_id": election_id}
            ).mappings().all()
            voters_list = [dict(v) for v in voters]
            return {
                "message": "Election eligibility fetched successfully.",
                "election": dict(election),
                "summary": {
                    "total_voters": len(voters_list),
                    "verified_voters": sum(1 for v in voters_list if v["verification_status"] == "verified"),
                    "eligible_voters": sum(1 for v in voters_list if v["eligibility_status"] == "eligible"),
                    "voted_voters": sum(1 for v in voters_list if v["eligibility_status"] == "voted"),
                    "suspended_voters": sum(1 for v in voters_list if v["eligibility_status"] == "suspended"),
                    "not_assigned_voters": sum(1 for v in voters_list if v["eligibility_status"] == "not_assigned"),
                },
                "voters": voters_list
            }
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch election eligibility.")


@app.post("/admin/elections/{election_id}/eligibility")
def assign_voter_eligibility(election_id: int, payload: EligibilityAssign, raw_request: Request, admin: dict = Depends(get_current_admin)):
    try:
        with engine.begin() as connection:
            election = connection.execute(
                text("SELECT election_id, election_name FROM elections WHERE election_id = :election_id"),
                {"election_id": election_id}
            ).mappings().first()
            if not election:
                raise HTTPException(status_code=404, detail="Election not found.")
            voter = connection.execute(
                text("""
                    SELECT v.voter_id, v.voter_number, v.verification_status, u.status AS user_status, u.name
                    FROM voters v JOIN users u ON v.user_id = u.user_id WHERE v.voter_id = :voter_id
                """),
                {"voter_id": payload.voter_id}
            ).mappings().first()
            if not voter:
                raise HTTPException(status_code=404, detail="Voter not found.")
            if voter["verification_status"] != "verified":
                raise HTTPException(status_code=400, detail="Only verified voters can be assigned election eligibility. Current status: " + voter["verification_status"])
            if voter["user_status"] != "active":
                raise HTTPException(status_code=400, detail="Voter account is inactive.")
            existing = connection.execute(
                text("SELECT eligibility_status FROM election_voters WHERE election_id = :election_id AND voter_id = :voter_id"),
                {"election_id": election_id, "voter_id": payload.voter_id}
            ).mappings().first()
            if existing and existing["eligibility_status"] == "voted":
                raise HTTPException(status_code=409, detail="Voter has already cast their ballot in this election.")
            result = connection.execute(
                text("""
                    INSERT INTO election_voters (election_id, voter_id, eligibility_status)
                    VALUES (:election_id, :voter_id, :status)
                    ON CONFLICT (election_id, voter_id)
                    DO UPDATE SET eligibility_status = EXCLUDED.eligibility_status
                    RETURNING election_voter_id, election_id, voter_id, eligibility_status
                """),
                {"election_id": election_id, "voter_id": payload.voter_id, "status": payload.status}
            ).mappings().first()
            log_audit_action(connection, admin["user_id"], f"ELIGIBILITY_UPDATE [election={election['election_name']}, voter={voter['voter_number']}, status={payload.status}]", get_client_ip(raw_request))
        return {"message": f"Voter '{voter['name']}' set to {payload.status} for {election['election_name']}.", "record": dict(result)}
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database error while assigning voter eligibility.")


@app.delete("/admin/elections/{election_id}/eligibility/{voter_id}")
def remove_voter_eligibility(election_id: int, voter_id: int, raw_request: Request, admin: dict = Depends(get_current_admin)):
    try:
        with engine.begin() as connection:
            existing = connection.execute(
                text("""
                    SELECT ev.election_voter_id, ev.eligibility_status, e.election_name, v.voter_number
                    FROM election_voters ev
                    JOIN elections e ON ev.election_id = e.election_id
                    JOIN voters v ON ev.voter_id = v.voter_id
                    WHERE ev.election_id = :election_id AND ev.voter_id = :voter_id
                """),
                {"election_id": election_id, "voter_id": voter_id}
            ).mappings().first()
            if not existing:
                raise HTTPException(status_code=404, detail="Eligibility record not found for this voter and election.")
            if existing["eligibility_status"] == "voted":
                raise HTTPException(status_code=409, detail="Cannot remove eligibility for a voter who has already cast a ballot.")
            connection.execute(
                text("DELETE FROM election_voters WHERE election_id = :election_id AND voter_id = :voter_id"),
                {"election_id": election_id, "voter_id": voter_id}
            )
            log_audit_action(connection, admin["user_id"], f"ELIGIBILITY_REMOVED [election={existing['election_name']}, voter={existing['voter_number']}]", get_client_ip(raw_request))
        return {"message": f"Eligibility removed for voter {existing['voter_number']} in {existing['election_name']}."}
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database error while removing voter eligibility.")


@app.post("/admin/elections/{election_id}/eligibility/batch")
def batch_assign_eligibility(election_id: int, payload: BatchEligibilityAssign, raw_request: Request, admin: dict = Depends(get_current_admin)):
    if not payload.voter_ids:
        raise HTTPException(status_code=400, detail="No voter IDs provided.")
    try:
        with engine.begin() as connection:
            election = connection.execute(
                text("SELECT election_id, election_name FROM elections WHERE election_id = :election_id"),
                {"election_id": election_id}
            ).mappings().first()
            if not election:
                raise HTTPException(status_code=404, detail="Election not found.")
            verified_voters = connection.execute(
                text("SELECT voter_id, voter_number FROM voters WHERE voter_id = ANY(:voter_ids) AND verification_status = 'verified'"),
                {"voter_ids": payload.voter_ids}
            ).mappings().all()
            if not verified_voters:
                raise HTTPException(status_code=400, detail="None of the selected voters are verified.")
            count = 0
            for v in verified_voters:
                existing = connection.execute(
                    text("SELECT eligibility_status FROM election_voters WHERE election_id = :election_id AND voter_id = :voter_id"),
                    {"election_id": election_id, "voter_id": v["voter_id"]}
                ).mappings().first()
                if existing and existing["eligibility_status"] == "voted":
                    continue
                connection.execute(
                    text("""
                        INSERT INTO election_voters (election_id, voter_id, eligibility_status)
                        VALUES (:election_id, :voter_id, :status)
                        ON CONFLICT (election_id, voter_id) DO UPDATE SET eligibility_status = EXCLUDED.eligibility_status
                    """),
                    {"election_id": election_id, "voter_id": v["voter_id"], "status": payload.status}
                )
                count += 1
            log_audit_action(connection, admin["user_id"], f"BATCH_ELIGIBILITY_SET [election={election['election_name']}, count={count}, status={payload.status}]", get_client_ip(raw_request))
        return {"message": f"Successfully updated eligibility for {count} verified voter(s).", "assigned_count": count}
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database error during batch eligibility assignment.")


@app.get("/admin/vote-monitoring")
def get_vote_monitoring_feed(election_id: Optional[int] = None, search: Optional[str] = None, admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            total_votes = connection.execute(text("SELECT COUNT(*) FROM votes")).scalar() or 0
            total_eligible = connection.execute(text("SELECT COUNT(*) FROM election_voters WHERE eligibility_status IN ('eligible', 'voted')")).scalar() or 0
            total_elections = connection.execute(text("SELECT COUNT(*) FROM elections")).scalar() or 0
            overall_turnout = round((total_votes / total_eligible * 100), 1) if total_eligible > 0 else 0.0
            elections_query = connection.execute(
                text("""
                    SELECT e.election_id, e.election_name, e.status, e.start_date, e.end_date,
                        (SELECT COUNT(*) FROM votes v WHERE v.election_id = e.election_id) AS votes_cast,
                        (SELECT COUNT(*) FROM election_voters ev WHERE ev.election_id = e.election_id AND ev.eligibility_status IN ('eligible', 'voted')) AS eligible_voters
                    FROM elections e ORDER BY e.election_id DESC
                """)
            ).mappings().all()
            elections_progress = []
            for e in elections_query:
                vc = e["votes_cast"]; ev = e["eligible_voters"]
                pct = round((vc / ev * 100), 1) if ev > 0 else 0.0
                elections_progress.append({
                    "election_id": e["election_id"], "election_name": e["election_name"], "status": e["status"],
                    "start_date": e["start_date"], "end_date": e["end_date"],
                    "votes_cast": vc, "eligible_voters": ev, "turnout_percentage": pct
                })
            votes_sql = """
                SELECT v.vote_id, v.election_id, e.election_name, c.candidate_id, c.name AS candidate_name,
                    c.symbol AS candidate_symbol, v.vote_token, v.timestamp AS vote_timestamp,
                    bt.transaction_id, bt.transaction_hash, bt.block_number, COALESCE(bt.status, 'confirmed') AS tx_status
                FROM votes v
                JOIN elections e ON v.election_id = e.election_id
                JOIN candidates c ON v.candidate_id = c.candidate_id
                LEFT JOIN blockchain_transactions bt ON v.vote_id = bt.vote_id
                WHERE (1=1)
            """
            params = {}
            if election_id is not None:
                votes_sql += " AND v.election_id = :election_id"
                params["election_id"] = election_id
            votes_sql += " ORDER BY v.timestamp DESC, v.vote_id DESC LIMIT 100"
            raw_votes = connection.execute(text(votes_sql), params).mappings().all()
            votes_list = []
            for v in raw_votes:
                token = v["vote_token"]
                masked_token = (token[:6] + "..." + token[-6:]) if len(token) > 12 else token
                item = {
                    "vote_id": f"VT-{v['vote_id']:04d}", "raw_vote_id": v["vote_id"], "election_id": v["election_id"],
                    "election_name": v["election_name"], "candidate_id": v["candidate_id"], "candidate_name": v["candidate_name"],
                    "candidate_symbol": v["candidate_symbol"], "vote_token": masked_token, "full_token": token,
                    "vote_timestamp": v["vote_timestamp"], "transaction_id": v["transaction_id"],
                    "transaction_hash": v["transaction_hash"] or "Pending Mining",
                    "block_number": v["block_number"] if v["block_number"] is not None else "Pending",
                    "tx_status": v["tx_status"]
                }
                if search:
                    s = search.lower()
                    if (s in item["election_name"].lower() or s in item["candidate_name"].lower() or
                        s in (item["candidate_symbol"] or "").lower() or s in (item["transaction_hash"] or "").lower() or
                        s in item["vote_id"].lower()):
                        votes_list.append(item)
                else:
                    votes_list.append(item)
            return {
                "message": "Vote monitoring feed fetched successfully.",
                "summary": {"total_votes_cast": total_votes, "total_eligible_voters": total_eligible,
                            "overall_turnout_percentage": overall_turnout, "total_elections": total_elections},
                "elections_progress": elections_progress, "votes": votes_list
            }
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch vote monitoring feed.")


class TamperSimulateRequest(BaseModel):
    action: Literal["tamper", "restore"]


@app.get("/admin/blockchain/blocks")
def get_blockchain_ledger(search: Optional[str] = None, order: Literal["asc", "desc"] = "desc", limit: int = 50, offset: int = 0, admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            ensure_genesis_block(connection)
            total_blocks = connection.execute(text("SELECT COUNT(*) FROM blocks")).scalar() or 0
            latest_block = connection.execute(text("SELECT block_number FROM blocks ORDER BY block_number DESC LIMIT 1")).scalar()
            order_clause = "ASC" if order == "asc" else "DESC"
            query = text(f"""
                SELECT b.block_id, b.block_number, b.previous_hash, b.current_hash, b.timestamp, b.nonce,
                    (SELECT COUNT(*) FROM blockchain_transactions bt WHERE bt.block_number = b.block_number) AS tx_count
                FROM blocks b ORDER BY b.block_number {order_clause} LIMIT :limit OFFSET :offset
            """)
            rows = connection.execute(query, {"limit": limit, "offset": offset}).mappings().all()
            blocks_list = []
            for r in rows:
                b_num = r["block_number"]
                txs = connection.execute(
                    text("""
                        SELECT bt.transaction_id, bt.vote_id, bt.transaction_hash, bt.block_number, bt.timestamp, bt.status,
                            c.name AS candidate_name, c.symbol AS candidate_symbol, e.election_name
                        FROM blockchain_transactions bt
                        JOIN votes v ON bt.vote_id = v.vote_id
                        JOIN candidates c ON v.candidate_id = c.candidate_id
                        JOIN elections e ON v.election_id = e.election_id
                        WHERE bt.block_number = :b_num ORDER BY bt.transaction_id ASC
                    """),
                    {"b_num": b_num}
                ).mappings().all()
                item = {
                    "block_id": r["block_id"], "block_number": r["block_number"], "height": f"Block #{r['block_number']}",
                    "previous_hash": r["previous_hash"], "current_hash": r["current_hash"],
                    "timestamp": r["timestamp"], "nonce": r["nonce"], "tx_count": r["tx_count"],
                    "transactions": [dict(t) for t in txs]
                }
                if search:
                    s = search.lower()
                    if (s in str(r["block_number"]) or s in r["current_hash"].lower() or
                        s in r["previous_hash"].lower() or any(s in t["transaction_hash"].lower() for t in txs)):
                        blocks_list.append(item)
                else:
                    blocks_list.append(item)
            return {"message": "Blockchain ledger fetched successfully.", "total_blocks": total_blocks,
                    "latest_block_number": latest_block, "chain_status": "active", "blocks": blocks_list}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch blockchain ledger.")


@app.get("/admin/blockchain/blocks/{block_number}")
def get_block_details(block_number: int, admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            block = connection.execute(text("SELECT * FROM blocks WHERE block_number = :block_number"), {"block_number": block_number}).mappings().first()
            if not block:
                raise HTTPException(status_code=404, detail=f"Block #{block_number} not found.")
            txs = connection.execute(
                text("""
                    SELECT bt.transaction_id, bt.vote_id, bt.transaction_hash, bt.block_hash, bt.block_number,
                        bt.timestamp, bt.status, c.name AS candidate_name, c.symbol AS candidate_symbol, e.election_name
                    FROM blockchain_transactions bt
                    JOIN votes v ON bt.vote_id = v.vote_id
                    JOIN candidates c ON v.candidate_id = c.candidate_id
                    JOIN elections e ON v.election_id = e.election_id
                    WHERE bt.block_number = :block_number ORDER BY bt.transaction_id ASC
                """),
                {"block_number": block_number}
            ).mappings().all()
            return {"block": dict(block), "transactions": [dict(t) for t in txs]}
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch block details.")


@app.post("/admin/blockchain/verify")
def verify_blockchain(raw_request: Request, admin: dict = Depends(get_current_admin)):
    try:
        with engine.begin() as connection:
            ensure_genesis_block(connection)
            result = verify_chain_integrity(connection)
            log_audit_action(connection, admin["user_id"],
                f"CHAIN_VERIFICATION [{result['status'].upper()}, Valid: {result['is_valid']}, Blocks: {result.get('total_blocks')}]",
                get_client_ip(raw_request))
            return {"verification": result, "verified_at": datetime.now(timezone.utc).isoformat()}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to execute blockchain integrity verification.")


@app.post("/admin/blockchain/simulate-tamper")
def simulate_tamper_attack(payload: TamperSimulateRequest, raw_request: Request, admin: dict = Depends(get_current_admin)):
    try:
        with engine.begin() as connection:
            if payload.action == "tamper":
                res = simulate_tamper(connection)
                action_str = f"TAMPER_ATTACK_SIMULATED [Vote: {res.get('vote_id')}]"
            else:
                res = restore_tamper(connection)
                action_str = f"TAMPER_RESTORED [Count: {res.get('restored_count')}]"
            log_audit_action(connection, admin["user_id"], action_str, get_client_ip(raw_request))
            return res
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to process tamper simulation.")


@app.get("/admin/results")
def get_aggregated_results(election_id: Optional[int] = None, admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            elections = connection.execute(
                text("""
                    SELECT e.election_id, e.election_name, e.description, e.start_date, e.end_date, e.status,
                        (SELECT COUNT(*) FROM votes v WHERE v.election_id = e.election_id) AS total_votes
                    FROM elections e ORDER BY e.election_id DESC
                """)
            ).mappings().all()
            if not elections:
                return {"elections": [], "selected_election": None,
                        "summary": {"total_votes": 0, "eligible_voters": 0, "turnout_percentage": 0.0,
                                    "is_completed": False, "has_winner": False},
                        "winner": None, "candidates": []}
            target_id = election_id if election_id is not None else elections[0]["election_id"]
            selected = next((e for e in elections if e["election_id"] == target_id), elections[0])
            total_votes = connection.execute(text("SELECT COUNT(*) FROM votes WHERE election_id = :eid"), {"eid": selected["election_id"]}).scalar() or 0
            eligible_voters = connection.execute(text("SELECT COUNT(*) FROM election_voters WHERE election_id = :eid AND eligibility_status IN ('eligible', 'voted')"), {"eid": selected["election_id"]}).scalar() or 0
            turnout_pct = round((total_votes / eligible_voters * 100), 1) if eligible_voters > 0 else 0.0
            candidates_results = connection.execute(
                text("""
                    SELECT c.candidate_id, c.name, c.symbol, c.description, c.status, COUNT(v.vote_id) AS vote_count
                    FROM candidates c
                    LEFT JOIN votes v ON c.candidate_id = v.candidate_id AND v.election_id = :eid
                    WHERE c.election_id = :eid
                    GROUP BY c.candidate_id ORDER BY vote_count DESC, c.name ASC
                """),
                {"eid": selected["election_id"]}
            ).mappings().all()
            results_list = []; winner = None; max_votes = -1
            for c in candidates_results:
                cnt = c["vote_count"]; pct = round((cnt / total_votes * 100), 1) if total_votes > 0 else 0.0
                cand_obj = {"candidate_id": c["candidate_id"], "name": c["name"], "symbol": c["symbol"],
                            "description": c["description"], "status": c["status"], "vote_count": cnt,
                            "percentage": pct, "is_winner": False}
                if cnt > max_votes and cnt > 0:
                    max_votes = cnt; winner = cand_obj
                results_list.append(cand_obj)
            if selected["status"] == "completed" and winner and max_votes > 0:
                winner["is_winner"] = True
            return {
                "elections": [dict(e) for e in elections], "selected_election": dict(selected),
                "summary": {"total_votes": total_votes, "eligible_voters": eligible_voters,
                            "turnout_percentage": turnout_pct, "is_completed": selected["status"] == "completed",
                            "has_winner": bool(winner and winner.get("is_winner"))},
                "winner": winner if (selected["status"] == "completed" and winner and winner.get("is_winner")) else (winner if total_votes > 0 else None),
                "candidates": results_list
            }
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to calculate aggregated results from PostgreSQL.")


@app.get("/admin/audit-logs")
def get_audit_logs(search: Optional[str] = None, user_id: Optional[int] = None, action: Optional[str] = None,
                   sort_order: Literal["desc", "asc"] = "desc", limit: int = 50, offset: int = 0,
                   admin: dict = Depends(get_current_admin)):
    try:
        with engine.connect() as connection:
            where_clauses = ["(1=1)"]; params = {"limit": limit, "offset": offset}
            if search:
                where_clauses.append("(al.action ILIKE :search OR u.name ILIKE :search OR u.email ILIKE :search OR al.ip_address ILIKE :search)")
                params["search"] = f"%{search.strip()}%"
            if user_id is not None:
                where_clauses.append("al.user_id = :user_id"); params["user_id"] = user_id
            if action:
                where_clauses.append("al.action ILIKE :action"); params["action"] = f"%{action.strip()}%"
            where_str = " AND ".join(where_clauses)
            order_str = "DESC" if sort_order == "desc" else "ASC"
            total_logs = connection.execute(text(f"SELECT COUNT(*) FROM audit_logs al LEFT JOIN users u ON al.user_id = u.user_id WHERE {where_str}"), params).scalar() or 0
            logs = connection.execute(
                text(f"""
                    SELECT al.log_id, al.user_id, u.name AS user_name, u.email AS user_email, u.role AS user_role,
                        al.action, al.timestamp, al.ip_address
                    FROM audit_logs al LEFT JOIN users u ON al.user_id = u.user_id
                    WHERE {where_str} ORDER BY al.timestamp {order_str}, al.log_id {order_str}
                    LIMIT :limit OFFSET :offset
                """), params
            ).mappings().all()
            actions = connection.execute(text("SELECT DISTINCT action FROM audit_logs ORDER BY action ASC")).scalars().all()
            users = connection.execute(
                text("SELECT DISTINCT u.user_id, u.name, u.role FROM audit_logs al JOIN users u ON al.user_id = u.user_id ORDER BY u.name ASC")
            ).mappings().all()
            return {
                "total_logs": total_logs,
                "logs": [{
                    "log_id": f"LOG-{l['log_id']:05d}", "raw_id": l["log_id"], "user_id": l["user_id"],
                    "actor": f"{l['user_name']} ({l['user_role']})" if l["user_name"] else f"User #{l['user_id']}",
                    "user_name": l["user_name"] or "System", "user_email": l["user_email"] or "",
                    "user_role": l["user_role"] or "system", "action": l["action"], "timestamp": l["timestamp"],
                    "ip_address": l["ip_address"] or "127.0.0.1", "security": "Normal"
                } for l in logs],
                "available_actions": list(actions), "available_users": [dict(u) for u in users]
            }
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch audit logs from PostgreSQL.")


# ============ VOTER SCHEMAS ============

class StudentVoteRequest(BaseModel):
    election_id: int
    candidate_id: int


class StudentProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)


class StudentPasswordChange(BaseModel):
    old_password: str = Field(min_length=1)
    new_password: str = Field(min_length=6, max_length=100)


# ============ VOTER ENDPOINTS ============

@app.get("/voter/dashboard")
def get_voter_dashboard(voter: dict = Depends(get_current_voter)):
    voter_id = voter["voter_id"]; user_id = voter["user_id"]
    try:
        with engine.connect() as connection:
            ensure_genesis_block(connection)
            assigned_stats = connection.execute(
                text("""
                    SELECT COUNT(ev.election_id) AS total_assigned,
                        COUNT(CASE WHEN e.status = 'active' THEN 1 END) AS active_count,
                        COUNT(CASE WHEN ev.eligibility_status = 'voted' THEN 1 END) AS voted_count,
                        COUNT(CASE WHEN e.status = 'draft' OR (e.status = 'active' AND e.start_date > NOW()) THEN 1 END) AS upcoming_count,
                        COUNT(CASE WHEN e.status = 'completed' THEN 1 END) AS completed_count
                    FROM election_voters ev JOIN elections e ON ev.election_id = e.election_id
                    WHERE ev.voter_id = :voter_id
                """), {"voter_id": voter_id}
            ).mappings().first()
            active_ballots = connection.execute(
                text("""
                    SELECT e.election_id, e.election_name, e.description, e.start_date, e.end_date, e.status,
                        e.scope_type, e.scope_value, ev.eligibility_status,
                        (SELECT COUNT(*) FROM candidates c WHERE c.election_id = e.election_id AND c.status = 'active') AS candidate_count
                    FROM election_voters ev JOIN elections e ON ev.election_id = e.election_id
                    WHERE ev.voter_id = :voter_id AND e.status = 'active'
                    ORDER BY e.end_date ASC
                """), {"voter_id": voter_id}
            ).mappings().all()
            recent_logs = connection.execute(
                text("SELECT log_id, action, timestamp FROM audit_logs WHERE user_id = :user_id ORDER BY timestamp DESC, log_id DESC LIMIT 5"),
                {"user_id": user_id}
            ).mappings().all()
            chain_status = verify_chain_integrity(connection)
            return {
                "voter": {"voter_id": voter["voter_id"], "user_id": voter["user_id"], "name": voter["name"],
                          "email": voter["email"], "voter_number": voter["voter_number"],
                          "verification_status": voter["verification_status"],
                          "college_id": voter.get("college_id"), "department": voter.get("department"),
                          "year": voter.get("year"), "class_name": voter.get("class_name")},
                "stats": {"total_assigned": assigned_stats["total_assigned"] if assigned_stats else 0,
                          "active_count": assigned_stats["active_count"] if assigned_stats else 0,
                          "voted_count": assigned_stats["voted_count"] if assigned_stats else 0,
                          "upcoming_count": assigned_stats["upcoming_count"] if assigned_stats else 0,
                          "completed_count": assigned_stats["completed_count"] if assigned_stats else 0},
                "active_ballots": [dict(b) for b in active_ballots],
                "recent_activity": [dict(l) for l in recent_logs],
                "ledger_status": {"is_valid": chain_status["is_valid"], "total_blocks": chain_status.get("total_blocks", 0), "status": chain_status.get("status", "intact")}
            }
    except SQLAlchemyError as err:
        print("Voter dashboard error:", err)
        raise HTTPException(status_code=503, detail="Unable to load student dashboard.")


@app.get("/voter/elections")
def get_voter_elections(voter: dict = Depends(get_current_voter)):
    voter_id = voter["voter_id"]
    try:
        with engine.connect() as connection:
            elections = connection.execute(
                text("""
                    SELECT e.election_id, e.election_name, e.description, e.start_date, e.end_date, e.status,
                        e.scope_type, e.scope_value,
                        COALESCE(ev.eligibility_status, 'auto') AS eligibility_status,
                        (SELECT COUNT(*) FROM candidates c WHERE c.election_id = e.election_id AND c.status = 'active') AS candidate_count
                    FROM elections e
                    LEFT JOIN election_voters ev ON ev.election_id = e.election_id AND ev.voter_id = :voter_id
                    WHERE e.status != 'draft'
                    ORDER BY e.election_id DESC
                """), {"voter_id": voter_id}
            ).mappings().all()
            results = []
            for el in elections:
                el_dict = dict(el)
                eff_status = compute_effective_status(el_dict)
                scope_ok, scope_reason = is_voter_eligible_for_election(voter, el_dict)
                can_vote = (eff_status == "active" and voter["verification_status"] == "verified"
                            and scope_ok and el["eligibility_status"] != "voted")
                results.append({
                    "election_id": el["election_id"], "election_name": el["election_name"],
                    "description": el["description"], "start_date": el["start_date"], "end_date": el["end_date"],
                    "status": eff_status, "db_status": el["status"],
                    "scope_type": el_dict.get("scope_type"), "scope_value": el_dict.get("scope_value"),
                    "eligibility_status": el["eligibility_status"],
                    "scope_eligible": scope_ok, "scope_reason": scope_reason,
                    "candidate_count": el["candidate_count"], "can_vote": can_vote
                })
            return {"voter_verification_status": voter["verification_status"], "total_elections": len(results), "elections": results}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to load assigned elections.")


@app.get("/voter/elections/{election_id}/candidates")
def get_election_candidates_for_voter(election_id: int, voter: dict = Depends(get_current_voter)):
    try:
        with engine.connect() as connection:
            enrollment = connection.execute(
                text("""
                    SELECT ev.eligibility_status, e.election_name, e.description, e.start_date, e.end_date,
                        e.status, e.scope_type, e.scope_value
                    FROM elections e
                    LEFT JOIN election_voters ev ON ev.election_id = e.election_id AND ev.voter_id = :voter_id
                    WHERE e.election_id = :election_id
                """), {"election_id": election_id, "voter_id": voter["voter_id"]}
            ).mappings().first()
            if not enrollment:
                raise HTTPException(status_code=404, detail="Election not found.")
            eligible, reason = is_voter_eligible_for_election(voter, dict(enrollment))
            if not eligible:
                raise HTTPException(status_code=403, detail=reason)
            candidates = connection.execute(
                text("""
                    SELECT candidate_id, election_id, name, symbol, description, status
                    FROM candidates WHERE election_id = :election_id AND status = 'active'
                    ORDER BY candidate_id ASC
                """), {"election_id": election_id}
            ).mappings().all()
            return {"election": dict(enrollment), "candidates": [dict(c) for c in candidates]}
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to load election candidates.")


@app.post("/voter/vote")
def cast_student_vote(payload: StudentVoteRequest, raw_request: Request, voter: dict = Depends(get_current_voter)):
    voter_id = voter["voter_id"]; user_id = voter["user_id"]
    election_id = payload.election_id; candidate_id = payload.candidate_id
    if voter.get("verification_status") != "verified":
        raise HTTPException(status_code=403, detail="Your voter registration has not been verified by administrators.")
    try:
        with engine.begin() as connection:
            election = connection.execute(
                text("""
                    SELECT election_id, election_name, status, start_date, end_date, scope_type, scope_value
                    FROM elections WHERE election_id = :election_id
                """), {"election_id": election_id}
            ).mappings().first()
            if not election:
                raise HTTPException(status_code=404, detail="Election does not exist.")

            # 2. Automatic time check
            voting_open, reason = is_voting_open(dict(election))
            if not voting_open:
                raise HTTPException(status_code=403, detail=reason)

            # 3. Scope-based automatic eligibility
            scope_ok, scope_reason = is_voter_eligible_for_election(voter, dict(election))
            if not scope_ok:
                raise HTTPException(status_code=403, detail=scope_reason)

            # 4. Validate candidate
            candidate = connection.execute(
                text("""
                    SELECT candidate_id, election_id, name, symbol, status
                    FROM candidates WHERE candidate_id = :candidate_id AND election_id = :election_id
                """), {"candidate_id": candidate_id, "election_id": election_id}
            ).mappings().first()
            if not candidate:
                raise HTTPException(status_code=400, detail="Invalid candidate selected for this election.")
            if candidate["status"] != "active":
                raise HTTPException(status_code=400, detail="The selected candidate is not active in this election.")

            # 5. Lock eligibility row
            ev = connection.execute(
                text("""
                    SELECT election_voter_id, eligibility_status
                    FROM election_voters WHERE election_id = :election_id AND voter_id = :voter_id
                    FOR UPDATE
                """), {"election_id": election_id, "voter_id": voter_id}
            ).mappings().first()

            if ev:
                if ev["eligibility_status"] == "voted":
                    raise HTTPException(status_code=409, detail="You have already cast your vote in this election. Duplicate voting is prevented.")
                if ev["eligibility_status"] not in ("eligible", "voted"):
                    raise HTTPException(status_code=403, detail=f"Your voting eligibility is '{ev['eligibility_status']}'. You cannot vote.")
            else:
                connection.execute(
                    text("""
                        INSERT INTO election_voters (election_id, voter_id, eligibility_status)
                        VALUES (:eid, :vid, 'eligible') ON CONFLICT (election_id, voter_id) DO NOTHING
                    """), {"eid": election_id, "vid": voter_id}
                )
                ev = connection.execute(
                    text("""
                        SELECT election_voter_id, eligibility_status
                        FROM election_voters WHERE election_id = :election_id AND voter_id = :voter_id FOR UPDATE
                    """), {"election_id": election_id, "voter_id": voter_id}
                ).mappings().first()
                if ev and ev["eligibility_status"] == "voted":
                    raise HTTPException(status_code=409, detail="You have already cast your vote in this election.")

            # 6. Record vote + mine block
            vote_token = secrets.token_hex(16)
            mined = record_vote_and_mine_block(connection=connection, election_id=election_id, candidate_id=candidate_id, vote_token=vote_token)
            connection.execute(
                text("UPDATE election_voters SET eligibility_status = 'voted' WHERE election_id = :election_id AND voter_id = :voter_id"),
                {"election_id": election_id, "voter_id": voter_id}
            )
            audit_msg = f"BALLOT_CAST_SEALED [election_id={election_id}]"
            log_audit_action(connection=connection, user_id=user_id, action=audit_msg, ip_address=get_client_ip(raw_request))
            return {
                "message": "Vote successfully cast and cryptographically sealed on the blockchain ledger!",
                "receipt": {
                    "vote_id": mined["vote_id"], "election_id": election_id, "election_name": election["election_name"],
                    "candidate_name": candidate["name"], "candidate_symbol": candidate["symbol"],
                    "vote_token": vote_token, "transaction_hash": mined["transaction_hash"],
                    "block_number": mined["block_number"], "block_hash": mined["block_hash"],
                    "previous_hash": mined["previous_hash"], "timestamp": mined["timestamp"]
                }
            }
    except HTTPException:
        raise
    except SQLAlchemyError as err:
        print("Vote submission error:", err)
        raise HTTPException(status_code=503, detail="Database transaction error while casting vote.")


@app.get("/voter/receipts")
def get_voter_receipts(election_id: Optional[int] = None, voter: dict = Depends(get_current_voter)):
    voter_id = voter["voter_id"]
    try:
        with engine.connect() as connection:
            voted_elections = connection.execute(
                text("""
                    SELECT e.election_id, e.election_name, e.description, ev.eligibility_status
                    FROM election_voters ev JOIN elections e ON ev.election_id = e.election_id
                    WHERE ev.voter_id = :voter_id AND ev.eligibility_status = 'voted'
                    ORDER BY e.election_id DESC
                """), {"voter_id": voter_id}
            ).mappings().all()
            receipts = []
            for ve in voted_elections:
                eid = ve["election_id"]
                if election_id is not None and eid != election_id:
                    continue
                tx_row = connection.execute(
                    text("""
                        SELECT bt.transaction_hash, bt.block_number, b.current_hash AS block_hash, b.previous_hash, b.timestamp
                        FROM blockchain_transactions bt
                        JOIN votes v ON bt.vote_id = v.vote_id
                        JOIN blocks b ON bt.block_number = b.block_number
                        WHERE v.election_id = :eid
                        ORDER BY bt.transaction_id DESC LIMIT 1
                    """), {"eid": eid}
                ).mappings().first()
                receipts.append({
                    "election_id": eid, "election_name": ve["election_name"], "description": ve["description"],
                    "voted": True,
                    "block_number": tx_row["block_number"] if tx_row else None,
                    "block_hash": tx_row["block_hash"] if tx_row else None,
                    "previous_hash": tx_row["previous_hash"] if tx_row else None,
                    "timestamp": tx_row["timestamp"] if tx_row else None,
                    "transaction_hash": tx_row["transaction_hash"] if tx_row else None,
                })
            return {"total_receipts": len(receipts), "receipts": receipts}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to fetch cryptographic receipts.")


@app.get("/voter/results")
def get_voter_results(election_id: Optional[int] = None, voter: dict = Depends(get_current_voter)):
    try:
        with engine.connect() as connection:
            completed_elections = connection.execute(
                text("""
                    SELECT e.election_id, e.election_name, e.description, e.start_date, e.end_date, e.status,
                        (SELECT COUNT(*) FROM votes v WHERE v.election_id = e.election_id) AS total_votes
                    FROM elections e WHERE e.status = 'completed'
                    ORDER BY e.end_date DESC, e.election_id DESC
                """)
            ).mappings().all()
            if not completed_elections:
                return {"elections": [], "selected_election": None,
                        "message": "No completed elections are currently available for public publication.",
                        "summary": {"total_votes": 0, "eligible_voters": 0, "turnout_percentage": 0.0,
                                    "is_completed": False, "has_winner": False},
                        "winner": None, "candidates": []}
            target_id = election_id if election_id is not None else completed_elections[0]["election_id"]
            selected = next((e for e in completed_elections if e["election_id"] == target_id), None)
            if not selected:
                raise HTTPException(status_code=403, detail="Results for this election cannot be revealed before completion.")
            total_votes = connection.execute(text("SELECT COUNT(*) FROM votes WHERE election_id = :eid"), {"eid": selected["election_id"]}).scalar() or 0
            eligible_voters = connection.execute(text("SELECT COUNT(*) FROM election_voters WHERE election_id = :eid AND eligibility_status IN ('eligible', 'voted')"), {"eid": selected["election_id"]}).scalar() or 0
            turnout_pct = round((total_votes / eligible_voters * 100), 1) if eligible_voters > 0 else 0.0
            candidates_results = connection.execute(
                text("""
                    SELECT c.candidate_id, c.name, c.symbol, c.description, c.status, COUNT(v.vote_id) AS vote_count
                    FROM candidates c
                    LEFT JOIN votes v ON c.candidate_id = v.candidate_id AND v.election_id = :eid
                    WHERE c.election_id = :eid GROUP BY c.candidate_id ORDER BY vote_count DESC, c.name ASC
                """), {"eid": selected["election_id"]}
            ).mappings().all()
            results_list = []; winner = None; max_votes = -1
            for c in candidates_results:
                cnt = c["vote_count"]; pct = round((cnt / total_votes * 100), 1) if total_votes > 0 else 0.0
                cand_obj = {"candidate_id": c["candidate_id"], "name": c["name"], "symbol": c["symbol"],
                            "description": c["description"], "status": c["status"], "vote_count": cnt,
                            "percentage": pct, "is_winner": False}
                if cnt > max_votes and cnt > 0:
                    max_votes = cnt; winner = cand_obj
                results_list.append(cand_obj)
            if winner and max_votes > 0:
                winner["is_winner"] = True
            return {
                "elections": [dict(e) for e in completed_elections], "selected_election": dict(selected),
                "summary": {"total_votes": total_votes, "eligible_voters": eligible_voters,
                            "turnout_percentage": turnout_pct, "is_completed": True,
                            "has_winner": bool(winner and winner.get("is_winner"))},
                "winner": winner if (winner and winner.get("is_winner")) else None,
                "candidates": results_list
            }
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to calculate voter results from PostgreSQL.")


@app.get("/voter/profile")
def get_voter_profile(voter: dict = Depends(get_current_voter)):
    voter_id = voter["voter_id"]; user_id = voter["user_id"]
    try:
        with engine.connect() as connection:
            assigned_count = connection.execute(text("SELECT COUNT(*) FROM election_voters WHERE voter_id = :vid"), {"vid": voter_id}).scalar() or 0
            voted_count = connection.execute(text("SELECT COUNT(*) FROM election_voters WHERE voter_id = :vid AND eligibility_status = 'voted'"), {"vid": voter_id}).scalar() or 0
            history_logs = connection.execute(
                text("SELECT al.log_id, al.action, al.timestamp FROM audit_logs al WHERE al.user_id = :uid AND al.action LIKE 'BALLOT_CAST_SEALED%' ORDER BY al.timestamp DESC"),
                {"uid": user_id}
            ).mappings().all()
            return {
                "user_id": voter["user_id"], "voter_id": voter["voter_id"], "name": voter["name"],
                "email": voter["email"], "role": voter["role"], "status": voter["status"],
                "voter_number": voter["voter_number"], "verification_status": voter["verification_status"],
                "college_id": voter.get("college_id"), "department": voter.get("department"),
                "year": voter.get("year"), "class_name": voter.get("class_name"),
                "eligible_elections_count": assigned_count, "elections_participated": voted_count,
                "ledger_history": [dict(h) for h in history_logs]
            }
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to load voter profile.")


@app.put("/voter/profile")
def update_voter_profile(payload: StudentProfileUpdate, raw_request: Request, voter: dict = Depends(get_current_voter)):
    user_id = voter["user_id"]
    if payload.name is None or not payload.name.strip():
        raise HTTPException(status_code=400, detail="Name cannot be empty.")
    new_name = payload.name.strip()
    try:
        with engine.begin() as connection:
            connection.execute(text("UPDATE users SET name = :name WHERE user_id = :uid"), {"name": new_name, "uid": user_id})
            log_audit_action(connection, user_id, f"STUDENT_PROFILE_UPDATED [new_name={new_name}]", get_client_ip(raw_request))
        return {"message": "Profile updated successfully.", "name": new_name}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to update profile.")


@app.post("/voter/change-password")
def change_voter_password(payload: StudentPasswordChange, raw_request: Request, voter: dict = Depends(get_current_voter)):
    user_id = voter["user_id"]
    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters long.")
    try:
        with engine.begin() as connection:
            user = connection.execute(text("SELECT password_hash FROM users WHERE user_id = :uid"), {"uid": user_id}).mappings().first()
            if not user or not verify_password(payload.old_password, user["password_hash"]):
                raise HTTPException(status_code=400, detail="Current password is incorrect.")
            new_hash = hash_password(payload.new_password)
            connection.execute(text("UPDATE users SET password_hash = :new_hash WHERE user_id = :uid"), {"new_hash": new_hash, "uid": user_id})
            log_audit_action(connection, user_id, "PASSWORD_CHANGED", get_client_ip(raw_request))
        return {"message": "Password changed successfully."}
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Unable to update password.")