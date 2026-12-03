import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import LoadingSpinner from './LoadingSpinner';
import { fetchExpenses } from '../utils/fetchExpenses';

const ComparisonChart = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [startDate1, setStartDate1] = useState('');
  const [endDate1, setEndDate1] = useState('');
  const [startDate2, setStartDate2] = useState('');
  const [endDate2, setEndDate2] = useState('');
  
  const [comparisonData, setComparisonData] = useState(null);

  useEffect(() => {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 10);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0, 10);

    setStartDate1(lastMonthStart);
    setEndDate1(lastMonthEnd);
    setStartDate2(thisMonthStart);
    setEndDate2(thisMonthEnd);
  }, []);

  const handleCompare = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const expenses = await fetchExpenses();
      
      const month1Expenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= new Date(startDate1) && expenseDate <= new Date(endDate1);
      });

      const month2Expenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= new Date(startDate2) && expenseDate <= new Date(endDate2);
      });

      const aggregateByCategory = (expenses) => {
        return expenses.reduce((acc, expense) => {
          const category = expense.category || 'Uncategorized';
          acc[category] = (acc[category] || 0) + parseFloat(expense.amount || 0);
          return acc;
        }, {});
      };

      const month1Data = aggregateByCategory(month1Expenses);
      const month2Data = aggregateByCategory(month2Expenses);

      const allCategories = [...new Set([...Object.keys(month1Data), ...Object.keys(month2Data)])];
      
      setComparisonData({
        categories: allCategories,
        month1: allCategories.map(cat => month1Data[cat] || 0),
        month2: allCategories.map(cat => month2Data[cat] || 0),
        month1Total: Object.values(month1Data).reduce((a, b) => a + b, 0),
        month2Total: Object.values(month2Data).reduce((a, b) => a + b, 0),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const chartData = comparisonData ? {
    labels: comparisonData.categories,
    datasets: [
      {
        label: `Period 1 (${formatDate(startDate1)} - ${formatDate(endDate1)})`,
        data: comparisonData.month1,
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
      {
        label: `Period 2 (${formatDate(startDate2)} - ${formatDate(endDate2)})`,
        data: comparisonData.month2,
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: 'white' },
      },
      title: {
        display: true,
        text: 'Expense Comparison',
        color: 'white',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: 'white' },
      },
      x: {
        ticks: { color: 'white' },
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className={location.pathname === '/comparison' ? 'wrapper' : ''}>
      {location.pathname === '/chart' && <Header />}
      <div className="content-container">
        <div className="content">
          <div className="generic-container">
            <div className="back-button-container">
              <button className="back-button" onClick={() => navigate(-1)}>← Back</button>
            </div>
            
            <h2>Compare Expenses</h2>

            <div className="filter-controls">
              <label>
                Month 1 Start Date:
                <input type="date" value={startDate1} onChange={(e) => setStartDate1(e.target.value)} />
              </label>
              <label>
                Month 1 End Date:
                <input type="date" value={endDate1} onChange={(e) => setEndDate1(e.target.value)} />
              </label>
              <label>
                Month 2 Start Date:
                <input type="date" value={startDate2} onChange={(e) => setStartDate2(e.target.value)} />
              </label>
              <label>
                Month 2 End Date:
                <input type="date" value={endDate2} onChange={(e) => setEndDate2(e.target.value)} />
              </label>
              <button onClick={handleCompare}>Compare</button>
            </div>

            {loading && <LoadingSpinner standalone={false} />}
            {error && <p className="error">{error}</p>}

            {comparisonData && (
              <>
                <p style={{textAlign: 'center', marginTop: '10px'}}>
                  Period 1: <strong>${comparisonData.month1Total.toFixed(2)}</strong> | 
                  Period 2: <strong>${comparisonData.month2Total.toFixed(2)}</strong> | 
                  Difference: <strong>${(comparisonData.month2Total - comparisonData.month1Total).toFixed(2)}</strong>
                </p>

                <div className="chart-wrapper">
                  <div className="bar-chart">
                    <Bar data={chartData} options={chartOptions} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ComparisonChart;
