class Comparison:

    def __init__(self, month1_data, month2_data):
        self.month1 = self._aggregate_by_category(month1_data)
        self.month2 = self._aggregate_by_category(month2_data)
 
    def _aggregate_by_category(self, expenses):
        aggregated = {}
        for expense in expenses:
            category = expense.get('category', 'Uncategorized')
            amount = float(expense.get('amount', 0))
            aggregated[category] = aggregated.get(category, 0) + amount
        return aggregated
    
    def compare(self):
        result = {
            'month1_total': sum(self.month1.values()),
            'month2_total': sum(self.month2.values()),
            'categories': {},
            'increased': [],
            'decreased': [],
            'new': [],
            'removed': []
        }
        
        all_categories = set(self.month1.keys()) | set(self.month2.keys())
        
        for category in all_categories:
            month1_amount = self.month1.get(category, 0)
            month2_amount = self.month2.get(category, 0)
            difference = month1_amount - month2_amount
            
            result['categories'][category] = {
                'month1': month1_amount,
                'month2': month2_amount,
                'difference': difference
            }
            
            if category not in self.month2:
                result['new'].append(category)
            elif category not in self.month1:
                result['removed'].append(category)
            elif difference > 0:
                result['increased'].append(category)
            elif difference < 0:
                result['decreased'].append(category)
        
        return result
