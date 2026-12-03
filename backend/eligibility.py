from typing import Optional
SCOPE_TYPES = ("COLLEGE", "DEPARTMENT", "YEAR", "CLASS")
def is_voter_eligible_for_election(voter: dict, election: dict) -> tuple[bool, Optional[str]]:
    scope_type = (election.get("scope_type") or "COLLEGE").upper()
    scope_value = election.get("scope_value")
    if scope_type == "COLLEGE":
        if not voter.get("college_id"):
            return False, "Aapke paas valid College ID nahi hai. Registration update karein."
        return True, None
    if scope_type == "DEPARTMENT":
        if not scope_value:
            return False, "Election ka department set nahi hai. Admin se contact karein."
        if (voter.get("department") or "").strip().lower() != scope_value.strip().lower():
            return False, f"Ye election sirf '{scope_value}' department ke liye hai. Aapka department: '{voter.get('department') or 'N/A'}'."
        return True, None
    if scope_type == "YEAR":
        if not scope_value:
            return False, "Election ka year set nahi hai. Admin se contact karein."
        if (voter.get("year") or "").strip().lower() != scope_value.strip().lower():
            return False, f"Ye election sirf '{scope_value}' ke students ke liye hai. Aapka year: '{voter.get('year') or 'N/A'}'."
        return True, None
    if scope_type == "CLASS":
        if not scope_value:
            return False, "Election ka class set nahi hai. Admin se contact karein."
        if (voter.get("class_name") or "").strip().lower() != scope_value.strip().lower():
            return False, f"Ye election sirf '{scope_value}' class ke liye hai. Aapki class: '{voter.get('class_name') or 'N/A'}'."
        return True, None
    return False, f"Unknown scope type: {scope_type}"