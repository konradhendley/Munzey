from expenseComparison import Comparison
import json

# Mock data for two months
month1_expenses = [
    {"category": "groceries", "amount": 450.00, "date": "2024-01-15"},
    {"category": "rent", "amount": 1200.00, "date": "2024-01-01"},
    {"category": "utilities", "amount": 150.00, "date": "2024-01-10"},
    {"category": "entertainment", "amount": 200.00, "date": "2024-01-20"},
    {"category": "transportation", "amount": 100.00, "date": "2024-01-25"},
]

month2_expenses = [
    {"category": "groceries", "amount": 380.00, "date": "2024-02-15"},
    {"category": "rent", "amount": 1200.00, "date": "2024-02-01"},
    {"category": "utilities", "amount": 175.00, "date": "2024-02-10"},
    {"category": "entertainment", "amount": 150.00, "date": "2024-02-20"},
    {"category": "transportation", "amount": 120.00, "date": "2024-02-25"},
]

# Create comparison and run
comparison = Comparison(month1_expenses, month2_expenses)
result = comparison.compare()

print(json.dumps(result, indent=2))
