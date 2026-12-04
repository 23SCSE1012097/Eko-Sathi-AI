import sqlite3
from pathlib import Path

DATABASE_PATH = (
    Path(__file__).resolve().parent
    / "database"
    / "ekosathi.db"
)


def get_connection():
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def get_all_customers():
    conn = get_connection()

    try:
        rows = conn.execute(
            "SELECT * FROM customers ORDER BY id"
        ).fetchall()

        return [dict(row) for row in rows]

    finally:
        conn.close()


def get_customer_by_id(customer_id):
    conn = get_connection()

    try:
        row = conn.execute(
            "SELECT * FROM customers WHERE id = ?",
            (customer_id,)
        ).fetchone()

        return dict(row) if row else None

    finally:
        conn.close()


def get_database_stats():
    conn = get_connection()

    try:
        stats = {}

        for table in ("customers", "actions", "execution_logs"):
            result = conn.execute(
                f"SELECT COUNT(*) FROM {table}"
            ).fetchone()

            stats[table] = result[0]

        return stats

    finally:
        conn.close()