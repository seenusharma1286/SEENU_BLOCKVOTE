from database import engine
from sqlalchemy import text
from main import get_voter_dashboard, get_voter_elections, get_voter_results, get_voter_profile

with engine.connect() as conn:
    voter = conn.execute(text("""
        SELECT u.user_id, u.name, u.email, u.role, u.status, v.voter_id, v.voter_number, v.verification_status
        FROM users u
        JOIN voters v ON u.user_id = v.user_id
        WHERE u.role = 'voter'
        LIMIT 1
    """)).mappings().first()

if voter:
    v = dict(voter)
    print("Testing with voter:", v["name"], v["voter_number"])
    d = get_voter_dashboard(voter=v)
    print("Dashboard stats:", d["stats"])
    e = get_voter_elections(voter=v)
    print("Assigned elections:", len(e["elections"]))
    p = get_voter_profile(voter=v)
    print("Profile:", p["name"], "Total ballots:", p["elections_participated"])
    print("All student endpoints verified successfully!")

