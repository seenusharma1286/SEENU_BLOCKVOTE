"""
Election time automation.
Admin sirf start_date aur end_date set kare — status automatic.
"""

from datetime import datetime, timezone
from typing import Optional


def compute_effective_status(election: dict) -> str:
    db_status = (election.get("status") or "draft").lower()
    if db_status == "cancelled":
        return "cancelled"
    if db_status == "draft":
        return "draft"

    now = datetime.now(timezone.utc)
    start_dt = election.get("start_date")
    end_dt = election.get("end_date")

    if start_dt and start_dt.tzinfo is None:
        start_dt = start_dt.replace(tzinfo=timezone.utc)
    if end_dt and end_dt.tzinfo is None:
        end_dt = end_dt.replace(tzinfo=timezone.utc)

    if end_dt and now >= end_dt:
        return "completed"
    if start_dt and now >= start_dt and (not end_dt or now < end_dt):
        return "active"
    if start_dt and now < start_dt:
        return "upcoming"

    return db_status


def is_voting_open(election: dict) -> tuple[bool, Optional[str]]:
    status = compute_effective_status(election)
    if status == "active":
        return True, None
    if status == "upcoming":
        return False, "Election abhi start nahi hua. Start time ka wait karein."
    if status == "completed":
        return False, "Election khatam ho chuka hai. Voting band hai."
    if status == "cancelled":
        return False, "Election cancel kar diya gaya hai."
    return False, "Election abhi draft mein hai. Admin se contact karein."