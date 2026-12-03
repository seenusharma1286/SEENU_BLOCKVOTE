import hashlib
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from sqlalchemy import text


GENESIS_PREVIOUS_HASH = "0" * 64


def format_timestamp(dt: datetime) -> str:
    """Standardize datetime to UTC ISO string with second precision for hashing."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    else:
        dt = dt.astimezone(timezone.utc)
    return dt.strftime("%Y-%m-%d %H:%M:%S")


def calculate_tx_hash(
    vote_id: int,
    election_id: int,
    candidate_id: int,
    vote_token: str,
    timestamp_str: str
) -> str:
    """Computes SHA-256 hash of a vote transaction."""
    payload = f"tx|{vote_id}|{election_id}|{candidate_id}|{vote_token}|{timestamp_str}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def calculate_block_hash(
    block_number: int,
    previous_hash: str,
    timestamp_str: str,
    nonce: int,
    tx_hashes_str: str = ""
) -> str:
    """Computes SHA-256 hash of a block header and its transactions."""
    payload = f"block|{block_number}|{previous_hash}|{timestamp_str}|{nonce}|{tx_hashes_str}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def ensure_genesis_block(connection) -> Dict[str, Any]:
    """Ensures Genesis Block (Block #0) exists in the database."""
    genesis = connection.execute(
        text("SELECT * FROM blocks WHERE block_number = 0")
    ).mappings().first()

    if genesis:
        return dict(genesis)

    genesis_time = datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc)
    time_str = format_timestamp(genesis_time)
    current_hash = calculate_block_hash(
        block_number=0,
        previous_hash=GENESIS_PREVIOUS_HASH,
        timestamp_str=time_str,
        nonce=0,
        tx_hashes_str="GENESIS_BLOCK_BLOCKVOTE"
    )

    result = connection.execute(
        text("""
            INSERT INTO blocks (block_number, previous_hash, current_hash, timestamp, nonce)
            VALUES (0, :prev_hash, :curr_hash, :ts, 0)
            RETURNING block_id, block_number, previous_hash, current_hash, timestamp, nonce
        """),
        {
            "prev_hash": GENESIS_PREVIOUS_HASH,
            "curr_hash": current_hash,
            "ts": genesis_time
        }
    ).mappings().first()

    return dict(result)


def record_vote_and_mine_block(
    connection,
    election_id: int,
    candidate_id: int,
    vote_token: str,
    vote_time: Optional[datetime] = None
) -> Dict[str, Any]:
    """
    Records a vote, constructs the transaction hash, and seals it into a new sequential block.
    """
    if vote_time is None:
        vote_time = datetime.now(timezone.utc)

    # 1. Ensure genesis block exists
    ensure_genesis_block(connection)

    # 2. Insert vote record
    vote_res = connection.execute(
        text("""
            INSERT INTO votes (election_id, candidate_id, vote_token, timestamp)
            VALUES (:election_id, :candidate_id, :vote_token, :timestamp)
            RETURNING vote_id, election_id, candidate_id, vote_token, timestamp
        """),
        {
            "election_id": election_id,
            "candidate_id": candidate_id,
            "vote_token": vote_token,
            "timestamp": vote_time
        }
    ).mappings().first()

    vote_id = vote_res["vote_id"]
    time_str = format_timestamp(vote_res["timestamp"])

    # 3. Compute transaction SHA-256 hash
    tx_hash = calculate_tx_hash(
        vote_id=vote_id,
        election_id=election_id,
        candidate_id=candidate_id,
        vote_token=vote_token,
        timestamp_str=time_str
    )

    # 4. Get the latest block to chain onto
    last_block = connection.execute(
        text("SELECT block_number, current_hash FROM blocks ORDER BY block_number DESC LIMIT 1")
    ).mappings().first()

    next_block_number = (last_block["block_number"] + 1) if last_block else 1
    previous_hash = last_block["current_hash"] if last_block else GENESIS_PREVIOUS_HASH

    # 5. Compute new block hash
    block_time = vote_time
    block_time_str = format_timestamp(block_time)
    nonce = 0
    new_block_hash = calculate_block_hash(
        block_number=next_block_number,
        previous_hash=previous_hash,
        timestamp_str=block_time_str,
        nonce=nonce,
        tx_hashes_str=tx_hash
    )

    # 6. Insert new block
    connection.execute(
        text("""
            INSERT INTO blocks (block_number, previous_hash, current_hash, timestamp, nonce)
            VALUES (:block_number, :prev_hash, :curr_hash, :ts, :nonce)
        """),
        {
            "block_number": next_block_number,
            "prev_hash": previous_hash,
            "curr_hash": new_block_hash,
            "ts": block_time,
            "nonce": nonce
        }
    )

    # 7. Insert blockchain transaction
    connection.execute(
        text("""
            INSERT INTO blockchain_transactions (
                vote_id, transaction_hash, block_hash, block_number, timestamp, status
            )
            VALUES (:vote_id, :tx_hash, :block_hash, :block_number, :ts, 'confirmed')
        """),
        {
            "vote_id": vote_id,
            "tx_hash": tx_hash,
            "block_hash": new_block_hash,
            "block_number": next_block_number,
            "ts": vote_time
        }
    )

    # 8. Update votes with transaction reference
    connection.execute(
        text("UPDATE votes SET blockchain_tx_id = :tx_hash WHERE vote_id = :vote_id"),
        {"tx_hash": tx_hash, "vote_id": vote_id}
    )

    # 9. Update results table
    refresh_election_results(connection, election_id)

    return {
        "vote_id": vote_id,
        "transaction_hash": tx_hash,
        "block_number": next_block_number,
        "block_hash": new_block_hash,
        "previous_hash": previous_hash,
        "timestamp": block_time_str
    }


def refresh_election_results(connection, election_id: int):
    """Aggregates vote counts and updates the results table for an election."""
    total_votes = connection.execute(
        text("SELECT COUNT(*) FROM votes WHERE election_id = :election_id"),
        {"election_id": election_id}
    ).scalar() or 0

    candidate_counts = connection.execute(
        text("""
            SELECT 
                c.candidate_id,
                COUNT(v.vote_id) AS vote_count
            FROM candidates c
            LEFT JOIN votes v 
                ON c.candidate_id = v.candidate_id AND v.election_id = :election_id
            WHERE c.election_id = :election_id
            GROUP BY c.candidate_id
        """),
        {"election_id": election_id}
    ).mappings().all()

    for row in candidate_counts:
        cid = row["candidate_id"]
        cnt = row["vote_count"]
        pct = round((cnt / total_votes * 100), 2) if total_votes > 0 else 0.0

        connection.execute(
            text("""
                INSERT INTO results (election_id, candidate_id, vote_count, percentage)
                VALUES (:election_id, :candidate_id, :vote_count, :percentage)
                ON CONFLICT (election_id, candidate_id)
                DO UPDATE SET
                    vote_count = EXCLUDED.vote_count,
                    percentage = EXCLUDED.percentage
            """),
            {
                "election_id": election_id,
                "candidate_id": cid,
                "vote_count": cnt,
                "percentage": pct
            }
        )


def verify_chain_integrity(connection) -> Dict[str, Any]:
    """
    Performs full cryptographic verification:
    1. Checks Genesis block
    2. Recalculates SHA-256 for all transactions using raw vote data
    3. Recalculates block hashes using previous block hashes
    4. Validates hash continuity across the chain
    """
    blocks = connection.execute(
        text("SELECT * FROM blocks ORDER BY block_number ASC")
    ).mappings().all()

    if not blocks:
        return {
            "is_valid": True,
            "status": "empty",
            "message": "Blockchain ledger is empty. No blocks created yet.",
            "total_blocks": 0,
            "total_transactions": 0,
            "broken_block": None,
            "expected_hash": None,
            "recomputed_hash": None
        }

    total_transactions_verified = 0

    for i, block in enumerate(blocks):
        b_num = block["block_number"]
        prev_hash = block["previous_hash"]
        curr_hash = block["current_hash"]
        b_time_str = format_timestamp(block["timestamp"])
        nonce = block["nonce"]

        # Check 1: Genesis block
        if b_num == 0:
            if prev_hash != GENESIS_PREVIOUS_HASH:
                return {
                    "is_valid": False,
                    "status": "failed",
                    "broken_block": 0,
                    "message": f"Genesis block has invalid previous_hash: expected {GENESIS_PREVIOUS_HASH[:16]}..., got {prev_hash[:16]}...",
                    "expected_hash": GENESIS_PREVIOUS_HASH,
                    "recomputed_hash": prev_hash,
                    "total_blocks": len(blocks),
                    "total_transactions": total_transactions_verified
                }
            expected_genesis_hash = calculate_block_hash(
                block_number=0,
                previous_hash=GENESIS_PREVIOUS_HASH,
                timestamp_str=b_time_str,
                nonce=0,
                tx_hashes_str="GENESIS_BLOCK_BLOCKVOTE"
            )
            if curr_hash != expected_genesis_hash:
                return {
                    "is_valid": False,
                    "status": "failed",
                    "broken_block": 0,
                    "message": "Genesis block current_hash does not match recalculated SHA-256 hash.",
                    "expected_hash": curr_hash,
                    "recomputed_hash": expected_genesis_hash,
                    "total_blocks": len(blocks),
                    "total_transactions": total_transactions_verified
                }
            continue

        # Check 2: Hash Continuity with previous block
        prev_block = blocks[i - 1]
        if prev_hash != prev_block["current_hash"]:
            return {
                "is_valid": False,
                "status": "failed",
                "broken_block": b_num,
                "message": f"Hash continuity broken at Block #{b_num}! previous_hash ({prev_hash[:16]}...) does not match Block #{prev_block['block_number']} current_hash ({prev_block['current_hash'][:16]}...).",
                "expected_hash": prev_block["current_hash"],
                "recomputed_hash": prev_hash,
                "total_blocks": len(blocks),
                "total_transactions": total_transactions_verified
            }

        # Check 3: Transactions within this block
        txs = connection.execute(
            text("""
                SELECT 
                    bt.transaction_id,
                    bt.vote_id,
                    bt.transaction_hash,
                    bt.block_hash,
                    bt.block_number,
                    v.election_id,
                    v.candidate_id,
                    v.vote_token,
                    v.timestamp AS vote_time
                FROM blockchain_transactions bt
                JOIN votes v ON bt.vote_id = v.vote_id
                WHERE bt.block_number = :b_num
                ORDER BY bt.transaction_id ASC
            """),
            {"b_num": b_num}
        ).mappings().all()

        recomputed_tx_hashes = []
        for tx in txs:
            tx_time_str = format_timestamp(tx["vote_time"])
            recomputed_tx = calculate_tx_hash(
                vote_id=tx["vote_id"],
                election_id=tx["election_id"],
                candidate_id=tx["candidate_id"],
                vote_token=tx["vote_token"],
                timestamp_str=tx_time_str
            )

            if recomputed_tx != tx["transaction_hash"]:
                return {
                    "is_valid": False,
                    "status": "failed",
                    "broken_block": b_num,
                    "message": f"Transaction tampering detected in Block #{b_num} (Vote ID: {tx['vote_id']})! Underlying vote data does not match SHA-256 transaction hash.",
                    "expected_hash": tx["transaction_hash"],
                    "recomputed_hash": recomputed_tx,
                    "total_blocks": len(blocks),
                    "total_transactions": total_transactions_verified
                }

            recomputed_tx_hashes.append(recomputed_tx)
            total_transactions_verified += 1

        # Check 4: Block current_hash recalculation
        tx_hashes_str = ",".join(recomputed_tx_hashes)
        recomputed_block_hash = calculate_block_hash(
            block_number=b_num,
            previous_hash=prev_hash,
            timestamp_str=b_time_str,
            nonce=nonce,
            tx_hashes_str=tx_hashes_str
        )

        if recomputed_block_hash != curr_hash:
            return {
                "is_valid": False,
                "status": "failed",
                "broken_block": b_num,
                "message": f"Cryptographic integrity breach at Block #{b_num}! Block current_hash does not match recalculated SHA-256 header hash.",
                "expected_hash": curr_hash,
                "recomputed_hash": recomputed_block_hash,
                "total_blocks": len(blocks),
                "total_transactions": total_transactions_verified
            }

    return {
        "is_valid": True,
        "status": "verified",
        "message": f"All {len(blocks)} sequential blocks and {total_transactions_verified} transactions verified with Python SHA-256. Cryptographic integrity 100% intact.",
        "total_blocks": len(blocks),
        "total_transactions": total_transactions_verified,
        "broken_block": None,
        "expected_hash": None,
        "recomputed_hash": None
    }


def simulate_tamper(connection) -> Dict[str, Any]:
    """Simulates a database tamper attack on the latest non-genesis vote."""
    vote = connection.execute(
        text("SELECT vote_id, vote_token FROM votes ORDER BY vote_id DESC LIMIT 1")
    ).mappings().first()

    if not vote:
        return {"status": "no_votes", "message": "No votes available to tamper."}

    if not vote["vote_token"].startswith("TAMPERED_"):
        connection.execute(
            text("UPDATE votes SET vote_token = :tampered WHERE vote_id = :vote_id"),
            {
                "tampered": f"TAMPERED_{vote['vote_token']}",
                "vote_id": vote["vote_id"]
            }
        )
        return {
            "status": "tampered",
            "vote_id": vote["vote_id"],
            "message": f"Tampered vote_token in Vote ID #{vote['vote_id']}. Chain verification will now detect cryptographic breach!"
        }

    return {
        "status": "already_tampered",
        "vote_id": vote["vote_id"],
        "message": f"Vote ID #{vote['vote_id']} is already in a tampered state."
    }


def restore_tamper(connection) -> Dict[str, Any]:
    """Restores any tampered vote tokens back to their original cryptographic state."""
    tampered_votes = connection.execute(
        text("SELECT vote_id, vote_token FROM votes WHERE vote_token LIKE 'TAMPERED_%'")
    ).mappings().all()

    for tv in tampered_votes:
        orig = tv["vote_token"].replace("TAMPERED_", "", 1)
        connection.execute(
            text("UPDATE votes SET vote_token = :orig WHERE vote_id = :vote_id"),
            {"orig": orig, "vote_id": tv["vote_id"]}
        )

    return {
        "status": "restored",
        "restored_count": len(tampered_votes),
        "message": f"Restored {len(tampered_votes)} tampered record(s). Ledger is back to clean cryptographic state."
    }

