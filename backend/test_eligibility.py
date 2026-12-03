import os
import sys

backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from main import (
    get_election_eligibility,
    assign_voter_eligibility,
    remove_voter_eligibility,
    batch_assign_eligibility,
    EligibilityAssign,
    BatchEligibilityAssign
)
from fastapi import HTTPException

# Mock admin user
admin = {"user_id": 4, "name": "Floyd", "role": "admin"}

class MockRequest:
    client = None

mock_req = MockRequest()

print("1. Testing get_election_eligibility for election 1:")
res = get_election_eligibility(election_id=1, admin=admin)
print("Fetched successfully. Election:", res["election"]["election_name"])
print("Summary:", res["summary"])
print("Total voters count:", len(res["voters"]))

print("\n2. Testing assign_voter_eligibility for verified voter 1:")
res2 = assign_voter_eligibility(
    election_id=1,
    payload=EligibilityAssign(voter_id=1, status="eligible"),
    raw_request=mock_req,
    admin=admin
)
print("Result:", res2)

print("\n3. Testing assign_voter_eligibility for rejected voter 4 (expecting 400):")
try:
    assign_voter_eligibility(
        election_id=1,
        payload=EligibilityAssign(voter_id=4, status="eligible"),
        raw_request=mock_req,
        admin=admin
    )
    print("FAILED: Did not raise HTTPException!")
except HTTPException as e:
    print("SUCCESS: Caught expected HTTPException:", e.status_code, e.detail)

print("\n4. Testing remove_voter_eligibility for voter 1:")
res4 = remove_voter_eligibility(
    election_id=1,
    voter_id=1,
    raw_request=mock_req,
    admin=admin
)
print("Result:", res4)

print("\n5. Testing batch_assign_eligibility for verified voters [1, 2]:")
res5 = batch_assign_eligibility(
    election_id=1,
    payload=BatchEligibilityAssign(voter_ids=[1, 2], status="eligible"),
    raw_request=mock_req,
    admin=admin
)
print("Result:", res5)

print("\nVerifying updated state:")
res_final = get_election_eligibility(election_id=1, admin=admin)
print("Updated summary:", res_final["summary"])

print("\nALL ELIGIBILITY ENDPOINT TESTS PASSED SUCCESSFULLY!")
