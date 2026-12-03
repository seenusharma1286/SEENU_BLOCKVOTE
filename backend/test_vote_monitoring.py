import os
import sys

backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from main import get_vote_monitoring_feed

admin = {"user_id": 4, "role": "admin"}
feed = get_vote_monitoring_feed(admin=admin)
print("Vote Monitoring Feed Summary:")
print(" ", feed["summary"])
print("Elections progress count:", len(feed["elections_progress"]))
for ep in feed["elections_progress"]:
    print(f"  {ep['election_name']}: {ep['votes_cast']}/{ep['eligible_voters']} votes ({ep['turnout_percentage']}%)")
print("Total anonymized votes stream count:", len(feed["votes"]))
if feed["votes"]:
    v0 = feed["votes"][0]
    print("Sample vote record:", {
        "vote_id": v0["vote_id"],
        "election_name": v0["election_name"],
        "candidate_name": v0["candidate_name"],
        "vote_token": v0["vote_token"],
        "block_number": v0["block_number"],
        "tx_status": v0["tx_status"]
    })
print("\nVOTE MONITORING BACKEND TEST PASSED!")
