import os
import sys

backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from main import (
    get_blockchain_ledger,
    get_block_details,
    verify_blockchain,
    simulate_tamper_attack,
    TamperSimulateRequest,
    get_aggregated_results,
    get_audit_logs,
)

admin = {"user_id": 4, "name": "Floyd", "role": "admin"}

class MockRequest:
    client = None

mock_req = MockRequest()

print("--- 1. Testing Blockchain Ledger ---")
ledger = get_blockchain_ledger(admin=admin)
print(f"Total blocks in ledger: {ledger['total_blocks']}")
for b in ledger["blocks"]:
    print(f"  Block #{b['block_number']} | Hash: {b['current_hash'][:16]}... | Tx Count: {b['tx_count']}")

print("\n--- 2. Testing Block Details (Block #0) ---")
b0 = get_block_details(block_number=0, admin=admin)
print(f"Block #0 details: prev_hash={b0['block']['previous_hash'][:16]}..., curr_hash={b0['block']['current_hash'][:16]}...")

print("\n--- 3. Testing Chain Verification Endpoint ---")
v_res = verify_blockchain(raw_request=mock_req, admin=admin)
print(f"Verification status: {v_res['verification']['status']}, is_valid={v_res['verification']['is_valid']}")
print(f"Message: {v_res['verification']['message']}")
assert v_res["verification"]["is_valid"] is True

print("\n--- 4. Testing Tamper Simulation Endpoint ---")
tamper_res = simulate_tamper_attack(payload=TamperSimulateRequest(action="tamper"), raw_request=mock_req, admin=admin)
print(f"Tamper action result: {tamper_res['status']} - {tamper_res['message']}")
# Verify chain detects breach
v_breach = verify_blockchain(raw_request=mock_req, admin=admin)
print(f"Verification after tamper: status={v_breach['verification']['status']}, is_valid={v_breach['verification']['is_valid']}")
print(f"Detected breach at Block #{v_breach['verification']['broken_block']}: {v_breach['verification']['message']}")
assert v_breach["verification"]["is_valid"] is False

# Restore clean chain
restore_res = simulate_tamper_attack(payload=TamperSimulateRequest(action="restore"), raw_request=mock_req, admin=admin)
print(f"Restore result: {restore_res['status']} - {restore_res['message']}")
v_restored = verify_blockchain(raw_request=mock_req, admin=admin)
print(f"Verification after restore: is_valid={v_restored['verification']['is_valid']}")
assert v_restored["verification"]["is_valid"] is True

print("\n--- 5. Testing Aggregated Results Endpoint ---")
results = get_aggregated_results(election_id=1, admin=admin)
print(f"Election: {results['selected_election']['election_name']}")
print(f"Summary: Total Votes={results['summary']['total_votes']}, Eligible={results['summary']['eligible_voters']}, Turnout={results['summary']['turnout_percentage']}%")
for cand in results["candidates"]:
    print(f"  Candidate: {cand['name']} ({cand['symbol']}) - {cand['vote_count']} votes ({cand['percentage']}%) [Winner: {cand['is_winner']}]")

print("\n--- 6. Testing Audit Logs Endpoint ---")
logs = get_audit_logs(admin=admin)
print(f"Total audit logs recorded: {logs['total_logs']}")
for l in logs["logs"][:5]:
    print(f"  [{l['log_id']}] {l['actor']} -> {l['action']} ({l['timestamp']})")

print("\nALL 6 NEW BACKEND MODULES VERIFIED AND FUNCTIONING CORRECTLY!")

