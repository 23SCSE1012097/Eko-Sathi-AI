
from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
from uuid import uuid4
import json

from backend.worker import RetentionWorker
from backend.db import (
    get_all_customers,
    get_customer_by_id,
    get_connection,
    get_database_stats
)

app = Flask(__name__)
CORS(app)

worker = RetentionWorker()

# -----------------------------
# HOME AND HEALTH
# -----------------------------

@app.route("/")
def home():
    return jsonify({
        "project": "EkoSathi AI",
        "status": "Running",
        "worker": "Active",
        "database": "Connected"
    })

@app.route("/api/health")
def health():
    try:
        stats = get_database_stats()

        return jsonify({
            "status": "healthy",
            "database": "connected",
            "database_stats": stats,
            "timestamp": datetime.now().isoformat()
        })

    except Exception as error:
        return jsonify({
            "status": "unhealthy",
            "error": str(error)
        }), 500

# -----------------------------
# CUSTOMER APIs
# -----------------------------

@app.route("/api/customers")
def get_customers():
    customers = get_all_customers()

    return jsonify({
        "total_customers": len(customers),
        "customers": customers
    })

@app.route("/api/summary")
def summary():
    customers = get_all_customers()

    high_risk = [
        c for c in customers
        if float(c["risk_score"]) >= 70
    ]

    inactive = [
        c for c in customers
        if c["segment"].lower() == "inactive"
    ]

    loyal = [
        c for c in customers
        if c["segment"].lower() == "loyal"
    ]

    return jsonify({
        "total_customers": len(customers),
        "high_risk_customers": len(high_risk),
        "inactive_customers": len(inactive),
        "loyal_customers": len(loyal)
    })

@app.route("/api/high-risk")
def high_risk():
    customers = get_all_customers()

    result = [
        c for c in customers
        if float(c["risk_score"]) >= 70
    ]

    return jsonify({
        "total": len(result),
        "customers": result
    })

# -----------------------------
# AI WORKER APIs
# -----------------------------

@app.route("/api/worker/analyze")
def worker_analyze():
    customers = get_all_customers()

    result = worker.analyze_customers(customers)

    return jsonify({
        "worker": "EkoSathi AI",
        "total_analyzed": len(result),
        "analysis": result
    })

@app.route("/api/worker/action-plan")
def worker_action_plan():
    customers = get_all_customers()

    result = worker.create_action_plan(customers)

    return jsonify(result)

@app.route("/api/worker/report")
def worker_report():
    customers = get_all_customers()

    result = worker.get_worker_report(customers)

    return jsonify(result)

# -----------------------------
# DATABASE CONNECTED WORKER
# -----------------------------

@app.route("/api/worker/analyze-database", methods=["GET"])
def worker_analyze_database():

    try:
        result = worker.analyze_database_customers()

        return jsonify({
            "success": True,
            "worker": "EkoSathi AI",
            "message": "Database customers analyzed successfully",
            "total_customers": result["total_customers"],
            "total_analyzed": len(result["analysis"]),
            "planned_actions": result["action_plan"]["planned_actions"],
            "approval_required": True,
            "analysis": result["analysis"],
            "action_plan": result["action_plan"],
            "execution_status": result["execution_status"]
        })

    except Exception as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500

# -----------------------------
# CREATE ACTION
# -----------------------------

@app.route("/api/worker/action", methods=["POST"])
def worker_action():
    data = request.get_json(silent=True) or {}

    customer_id = data.get("customer_id")
    action = data.get("action")

    if customer_id is None or not action:
        return jsonify({
            "success": False,
            "error": "customer_id and action are required"
        }), 400

    try:
        customer_id = int(customer_id)

    except (ValueError, TypeError):
        return jsonify({
            "success": False,
            "error": "customer_id must be an integer"
        }), 400

    customer = get_customer_by_id(customer_id)

    if customer is None:
        return jsonify({
            "success": False,
            "error": "Customer not found"
        }), 404

    allowed_actions = [
        "Personalized Follow-up",
        "Send Reengagement Message",
        "Offer Discount",
        "Maintain Relationship"
    ]

    if action not in allowed_actions:
        return jsonify({
            "success": False,
            "error": "Invalid action"
        }), 400

    message = data.get("message") or worker.generate_message(customer)

    if not isinstance(message, str) or not message.strip():
        return jsonify({
            "success": False,
            "error": "A valid message is required"
        }), 400

    action_id = str(uuid4())
    created_at = datetime.now().isoformat()

    stored_message = (
        f"Action: {action}\n"
        f"Message: {message.strip()}"
    )

    conn = get_connection()

    try:
        conn.execute(
            """
            INSERT INTO actions
            (id, customer_id, message, status, created_at, executed_at)
            VALUES (?, ?, ?, ?, ?, NULL)
            """,
            (
                action_id,
                customer_id,
                stored_message,
                "pending_approval",
                created_at
            )
        )

        conn.commit()

    except Exception as error:
        conn.rollback()

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500

    finally:
        conn.close()

    return jsonify({
        "success": True,
        "message": "Action saved. Human approval is required.",
        "action": {
            "id": action_id,
            "customer_id": customer_id,
            "customer_name": customer["name"],
            "action": action,
            "message": message.strip(),
            "status": "pending_approval",
            "created_at": created_at
        }
    }), 201

# -----------------------------
# GET SAVED ACTIONS
# -----------------------------

@app.route("/api/worker/actions", methods=["GET"])
def get_worker_actions():
    conn = get_connection()

    try:
        rows = conn.execute(
            """
            SELECT
                actions.id,
                actions.customer_id,
                customers.name AS customer_name,
                actions.message,
                actions.status,
                actions.created_at,
                actions.executed_at
            FROM actions
            LEFT JOIN customers
            ON actions.customer_id = customers.id
            ORDER BY actions.created_at DESC
            """
        ).fetchall()

        actions = [dict(row) for row in rows]

        return jsonify({
            "total_actions": len(actions),
            "actions": actions
        })

    finally:
        conn.close()

# -----------------------------
# HUMAN APPROVAL
# -----------------------------

@app.route(
    "/api/worker/actions/<string:action_id>/approve",
    methods=["POST"]
)
def approve_worker_action(action_id):
    conn = get_connection()

    try:
        action = conn.execute(
            "SELECT * FROM actions WHERE id = ?",
            (action_id,)
        ).fetchone()

        if action is None:
            return jsonify({
                "success": False,
                "error": "Action not found"
            }), 404

        if action["status"] != "pending_approval":
            return jsonify({
                "success": False,
                "error": "Only pending actions can be approved",
                "current_status": action["status"]
            }), 409

        conn.execute(
            """
            UPDATE actions
            SET status = ?
            WHERE id = ?
            """,
            ("approved", action_id)
        )

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Action approved successfully",
            "action_id": action_id,
            "status": "approved",
            "note": "Approval recorded. No external message has been sent."
        })

    except Exception as error:
        conn.rollback()

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500

    finally:
        conn.close()

# -----------------------------
# EXECUTE APPROVED ACTION
# -----------------------------

@app.route(
    "/api/worker/actions/<string:action_id>/execute",
    methods=["POST"]
)
def execute_worker_action(action_id):
    conn = get_connection()

    try:
        action = conn.execute(
            "SELECT * FROM actions WHERE id = ?",
            (action_id,)
        ).fetchone()

        if action is None:
            return jsonify({
                "success": False,
                "error": "Action not found"
            }), 404

        if action["status"] != "approved":
            return jsonify({
                "success": False,
                "error": "Only approved actions can be executed",
                "current_status": action["status"]
            }), 409

        executed_at = datetime.now().isoformat()

        log_details = {
            "action_id": action_id,
            "customer_id": action["customer_id"],
            "message": action["message"],
            "execution_type": "internal_simulation"
        }

        conn.execute(
            """
            UPDATE actions
            SET status = ?, executed_at = ?
            WHERE id = ?
            """,
            ("completed", executed_at, action_id)
        )

        conn.execute(
            """
            INSERT INTO execution_logs
            (event, details, created_at)
            VALUES (?, ?, ?)
            """,
            (
                "action_executed",
                json.dumps(log_details),
                executed_at
            )
        )

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Approved action processed successfully",
            "execution_type": "internal_simulation",
            "action_id": action_id,
            "status": "completed",
            "executed_at": executed_at
        })

    except Exception as error:
        conn.rollback()

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500

    finally:
        conn.close()

# -----------------------------
# EXECUTION LOGS
# -----------------------------

@app.route("/api/worker/execution-logs")
def get_execution_logs():
    conn = get_connection()

    try:
        rows = conn.execute(
            """
            SELECT id, event, details, created_at
            FROM execution_logs
            ORDER BY id DESC
            """
        ).fetchall()

        return jsonify({
            "total_logs": len(rows),
            "logs": [dict(row) for row in rows]
        })

    finally:
        conn.close()

# -----------------------------
# REENGAGEMENT PREVIEW
# -----------------------------

@app.route("/api/reengagement/<int:customer_id>")
def reengagement(customer_id):
    customer = get_customer_by_id(customer_id)

    if customer is None:
        return jsonify({
            "error": "Customer not found"
        }), 404

    return jsonify({
        "customer_id": customer_id,
        "customer_name": customer["name"],
        "risk_score": customer["risk_score"],
        "message": worker.generate_message(customer),
        "status": "Preview - Approval Required"
    })

# -----------------------------
# BUSINESS GOAL TRACKING
# -----------------------------

@app.route("/api/worker/goal", methods=["GET"])
def worker_goal():

    try:
        customers = get_all_customers()

        total_customers = len(customers)

        current_revenue = sum(
            float(c["monthly_spend"])
            for c in customers
        )

        previous_revenue = sum(
            float(c["previous_month_spend"])
            for c in customers
        )

        inactive_customers = sum(
            1 for c in customers
            if c["segment"].lower() == "inactive"
        )

        declining_customers = sum(
            1 for c in customers
            if c["segment"].lower() == "declining"
        )

        active_customers = total_customers - inactive_customers

        if previous_revenue > 0:
            revenue_growth = (
                (current_revenue - previous_revenue)
                / previous_revenue
            ) * 100
        else:
            revenue_growth = 0

        active_customer_rate = (
            (active_customers / total_customers) * 100
            if total_customers > 0 else 0
        )

        revenue_target = 15
        retention_target = 85

        revenue_goal_status = (
            "Achieved"
            if revenue_growth >= revenue_target
            else "Needs Attention"
        )

        return jsonify({
            "success": True,
            "worker": "EkoSathi AI",

            "business_goal": (
                "Improve customer retention and achieve "
                "month-on-month business revenue growth"
            ),

            "metrics": {
                "total_customers": total_customers,

                "current_monthly_revenue": round(
                    current_revenue, 2
                ),

                "previous_monthly_revenue": round(
                    previous_revenue, 2
                ),

                "revenue_growth_percentage": round(
                    revenue_growth, 2
                ),

                "inactive_customers": inactive_customers,
                "declining_customers": declining_customers,
                "active_customers": active_customers,

                "active_customer_rate_estimate": round(
                    active_customer_rate, 2
                ),

                "verified_retention_percentage": None
            },

            "targets": {
                "revenue_growth_percentage": revenue_target,
                "retention_percentage": retention_target
            },

            "goal_status": (
                "On Track"
                if revenue_goal_status == "Achieved"
                else "Needs Attention"
            ),

            "revenue_goal_status": revenue_goal_status,

            "retention_goal_status": "Not Measurable",

            "measurement_notes": [
                "Active customer rate is an estimate based on non-inactive segments.",
                "Active customer rate is not the same as verified customer retention.",
                "Verified retention requires repeat-purchase or transaction history.",
                "Revenue growth is calculated from the supplied current and previous monthly spend fields.",
                "Action execution is currently an internal simulation and does not prove actual revenue improvement."
            ]
        })

    except Exception as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500

# -----------------------------
# RUN APPLICATION
# -----------------------------

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        debug=True,
        port=5000
    )