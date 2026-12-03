"""
Background scheduler: auto-start / auto-close elections based on time.
Runs every 30 seconds.
"""

import asyncio
from sqlalchemy import text
from database import engine


async def auto_close_elections_loop():
    while True:
        try:
            with engine.begin() as conn:
                closed = conn.execute(
                    text("""
                        UPDATE elections
                        SET status = 'completed'
                        WHERE status = 'active'
                          AND end_date IS NOT NULL
                          AND end_date < NOW()
                        RETURNING election_id, election_name
                    """)
                ).mappings().all()
                if closed:
                    names = ", ".join(f"#{r['election_id']} {r['election_name']}" for r in closed)
                    print(f"[SCHEDULER] Auto-closed {len(closed)} election(s): {names}")

                started = conn.execute(
                    text("""
                        UPDATE elections
                        SET status = 'active'
                        WHERE status = 'draft'
                          AND start_date IS NOT NULL
                          AND start_date <= NOW()
                          AND (end_date IS NULL OR end_date > NOW())
                        RETURNING election_id, election_name
                    """)
                ).mappings().all()
                if started:
                    names = ", ".join(f"#{r['election_id']} {r['election_name']}" for r in started)
                    print(f"[SCHEDULER] Auto-started {len(started)} election(s): {names}")
        except Exception as e:
            print(f"[SCHEDULER] Error: {e}")
        await asyncio.sleep(30)