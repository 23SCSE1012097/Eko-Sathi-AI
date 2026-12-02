
from backend.db import get_all_customers
from backend.ekosathi import EkoSathiAI

class RetentionWorker:

    def __init__(self):
        self.retention_goal = 85
        self.revenue_growth_goal = 15
        self.critical_risk = 80
        self.high_risk = 60
        self.medium_risk = 40

        try:
            self.ai = EkoSathiAI()
            print("Eko Sathi Gemini AI initialized successfully")

        except Exception as error:
            print("Gemini initialization failed:", error)
            self.ai = None

    def get_priority(self, risk):

        if risk >= self.critical_risk:
            return "Critical", "Immediate Re-engagement"

        elif risk >= self.high_risk:
            return "High", "Personalized Follow-up"

        elif risk >= self.medium_risk:
            return "Medium", "Engagement Campaign"

        return "Low", "Maintain Relationship"

    def analyze_customers(self, customers):

        analysis = []

        for customer in customers:

            risk = float(customer.get("risk_score", 0))
            priority, action = self.get_priority(risk)

            analysis.append({
                "customer_id": customer["id"],
                "customer_name": customer["name"],
                "segment": customer.get("segment", "Unknown"),
                "risk_score": risk,
                "priority": priority,
                "recommended_action": action,
                "last_purchase_days": customer.get(
                    "last_purchase_days", 0
                ),
                "purchase_frequency": customer.get(
                    "purchase_frequency", 0
                )
            })

        return analysis

    def generate_message(self, customer):

        if self.ai:

            try:
                message = self.ai.generate_customer_message(customer)

                if message:
                    return message

            except Exception as error:
                print("Gemini message generation failed:", error)

        name = customer["name"]
        risk = float(customer.get("risk_score", 0))
        segment = customer.get("segment", "Regular")
        days = int(customer.get("last_purchase_days", 0))

        if risk >= 80:
            return (
                f"Hi {name}, we miss you! "
                "We would love to welcome you back. "
                "Explore our special offers on your next purchase."
            )

        elif risk >= 60:
            return (
                f"Hi {name}, it has been {days} days "
                "since your last purchase. "
                "Discover our latest products and exclusive offers."
            )

        elif risk >= 40:
            return (
                f"Hi {name}, thank you for being with us. "
                "Explore our latest collection and stay connected."
            )

        return (
            f"Hi {name}, thank you for being "
            f"our valued {segment} customer!"
        )

    def create_action_plan(self, customers):

        action_plan = []

        for customer in customers:

            risk = float(customer.get("risk_score", 0))

            if risk < self.high_risk:
                continue

            priority, recommended_action = self.get_priority(risk)

            action_plan.append({
                "customer_id": customer["id"],
                "customer_name": customer["name"],
                "risk_score": risk,
                "priority": priority,
                "action": recommended_action,
                "message": self.generate_message(customer),
                "status": "pending_approval"
            })

        return {
            "total_customers": len(customers),
            "planned_actions": len(action_plan),
            "approval_required": True,
            "actions": action_plan
        }

    def get_worker_report(self, customers):

        analysis = self.analyze_customers(customers)
        action_plan = self.create_action_plan(customers)

        critical_count = sum(
            1 for item in analysis
            if item["priority"] == "Critical"
        )

        high_count = sum(
            1 for item in analysis
            if item["priority"] == "High"
        )

        return {
            "worker": "EkoSathi AI",
            "total_customers": len(customers),
            "analysis": analysis,
            "action_plan": action_plan,
            "critical_customers": critical_count,
            "high_priority_customers": high_count,
            "retention_goal": self.retention_goal,
            "revenue_growth_goal": self.revenue_growth_goal,
            "execution_status": "Waiting for Approval"
        }

    def analyze_database_customers(self):

        customers = get_all_customers()

        return {
            "total_customers": len(customers),
            "analysis": self.analyze_customers(customers),
            "action_plan": self.create_action_plan(customers),
            "execution_status": "Waiting for Approval"
        }