import os
import sys

backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from database import engine, text
from blockchain import ensure_genesis_block, record_vote_and_mine_block, verify_chain_integrity

with engine.begin() as conn:
    print("1. Testing Genesis block creation...")
    gen = ensure_genesis_block(conn)
    print("Genesis block:", gen)

    print("\n2. Initial chain verification...")
    v_res = verify_chain_integrity(conn)
    print("Verification result:", v_res)
    assert v_res["is_valid"] is True

    print("\n3. Testing vote sealing and mining a block...")
    mine_res = record_vote_and_mine_block(
        connection=conn,
        election_id=1,
        candidate_id=3,
        vote_token="VT_TEST_TOKEN_001"
    )
    print("Mined block:", mine_res)

    print("\n4. Verifying chain with 1 vote block...")
    v_res2 = verify_chain_integrity(conn)
    print("Verification result:", v_res2)
    assert v_res2["is_valid"] is True
    assert v_res2["total_blocks"] == 2
    assert v_res2["total_transactions"] == 1

    print("\n5. Testing tamper detection by temporarily modifying vote_token in votes table...")
    conn.execute(
        text("UPDATE votes SET vote_token = 'TAMPERED_TOKEN' WHERE vote_id = :vid"),
        {"vid": mine_res["vote_id"]}
    )
    tamper_check = verify_chain_integrity(conn)
    print("Tamper check result:", tamper_check)
    assert tamper_check["is_valid"] is False
    assert tamper_check["broken_block"] == 1
    print("Tamper detection successfully detected breach at Block #1!")

    # Restore valid token
    conn.execute(
        text("UPDATE votes SET vote_token = 'VT_TEST_TOKEN_001' WHERE vote_id = :vid"),
        {"vid": mine_res["vote_id"]}
    )
    restore_check = verify_chain_integrity(conn)
    assert restore_check["is_valid"] is True
    print("Chain successfully restored and verified!")

    print("\nAll Blockchain Cryptographic Tests Passed!")

