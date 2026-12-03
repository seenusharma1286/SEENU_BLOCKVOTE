import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text

# Load database settings from the .env file (supports backend/ or root execution)
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

# Check whether the database URL exists
if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing. Check your .env file.")

# Create the PostgreSQL connection engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)


# Function to test the database connection
def test_database_connection():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))
        return result.scalar()