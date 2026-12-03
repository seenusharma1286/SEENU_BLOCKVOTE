
from getpass import getpass
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from database import engine
from security import hash_password


name = input("Enter admin name: ").strip()
email = input("Enter admin email: ").strip().lower()
password = getpass("Enter admin password: ")

if len(password) < 8:
    raise ValueError("Password must contain at least 8 characters.")

password_hash = hash_password(password)

try:
    with engine.begin() as connection:

        existing = connection.execute(
            text("SELECT user_id FROM users WHERE LOWER(email) = :email"),
            {"email": email}
        ).first()

        if existing:
            print("An account with this email already exists.")
        else:
            connection.execute(
                text("""
                    INSERT INTO users
                    (name, email, password_hash, role, status)
                    VALUES
                    (:name, :email, :password_hash, 'admin', 'active')
                """),
                {
                    "name": name,
                    "email": email,
                    "password_hash": password_hash
                }
            )

            print("Admin account created successfully!")

except SQLAlchemyError as error:
    print("Database error:", error)
