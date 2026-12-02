
import os
from dotenv import load_dotenv
from google import genai

class EkoSathiAI:

    def __init__(self):
        load_dotenv()

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY not found in .env")

        self.client = genai.Client(api_key=api_key)
        self.model = "gemini-3.5-flash-lite"

    def generate_response(self, prompt):
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt
            )

            return response.text.strip() if response.text else None

        except Exception as error:
            print("Gemini API Error:", error)
            return None

    def generate_customer_message(self, customer):
        prompt = f"""
You are Eko Sathi AI, a customer retention assistant.

Customer:
Name: {customer.get("name", "Customer")}
Segment: {customer.get("segment", "Regular")}
Risk Score: {customer.get("risk_score", 0)}
Days Since Last Purchase: {customer.get("last_purchase_days", 0)}
Purchase Frequency: {customer.get("purchase_frequency", 0)}

Write one personalized, friendly and professional
re-engagement message of 30-60 words.

Do not mention internal risk scores.
Do not invent discounts or offers.
Return only the message.
"""
        return self.generate_response(prompt)

    def analyze_customer(self, customer):
        prompt = f"""
You are Eko Sathi AI, a customer retention analyst.

Customer details:
Name: {customer.get("name", "Unknown")}
Segment: {customer.get("segment", "Unknown")}
Risk Score: {customer.get("risk_score", 0)}
Monthly Spend: {customer.get("monthly_spend", 0)}
Previous Month Spend: {customer.get("previous_month_spend", 0)}
Last Purchase Days: {customer.get("last_purchase_days", 0)}
Purchase Frequency: {customer.get("purchase_frequency", 0)}

Explain:
1. Customer retention situation.
2. Possible concern.
3. Recommended action.

Do not invent missing information.
Keep the response concise.
"""
        return self.generate_response(prompt)