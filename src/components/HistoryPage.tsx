import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Target,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  Download,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Activity
} from 'lucide-react';
import { format, subMonths, startOfMonth } from 'date-fns';

interface BudgetEntry {
  id: string;
  date: string;
  totalIncome: number;
  totalExpenses: number;
  remaining: number;
  savingsGoal: number;
  expenses: { [category: string]: number };
  status: 'healthy' | 'warning' | 'danger';
}

interface HistoryPageProps {
  onBack: () => void;
  user: any;
}

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const HistoryPage: React.FC<HistoryPageProps> = ({ onBack, user }) => {
  const [budgetHistory, setBudgetHistory] = useState<BudgetEntry[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'3m' | '6m' | '1y'>('6m');
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area'>('line');

  // Generate sample historical data
  useEffect(() => {
    const generateHistoryData = () => {
      const data: BudgetEntry[] = [];
      const months = selectedPeriod === '3m' ? 3 : selectedPeriod === '6m' ? 6 : 12;
      
      for (let i = months - 1; i >= 0; i--) {
        const date = startOfMonth(subMonths(new Date(), i));
        const baseIncome = 4500 + Math.random() * 1000;
        const baseExpenses = 3200 + Math.random() * 800;
        const savingsGoal = 800 + Math.random() * 400;
        
        const expenses = {
          Housing: 1200 + Math.random() * 300,
          Utilities: 150 + Math.random() * 100,
          Transport: 300 + Math.random() * 200,
          Upkeep: 200 + Math.random() * 150,
          Food: 400 + Math.random() * 200,
          Entertainment: 250 + Math.random() * 200,
          Healthcare: 180 + Math.random() * 120,
          Miscellaneous: 200 + Math.random() * 150
        };
        
        const totalExpenses = Object.values(expenses).reduce((sum, val) => sum + val, 0);
        const remaining = baseIncome - totalExpenses;
        
        let status: 'healthy' | 'warning' | 'danger' = 'healthy';
        if (remaining < 0) status = 'danger';
        else if (remaining < savingsGoal * 0.7) status = 'warning';
        
        data.push({
          id: `entry-${i}`,
          date: format(date, 'MMM yyyy'),
          totalIncome: baseIncome,
          totalExpenses,
          remaining,
          savingsGoal,
          expenses,
          status
        });
      }
      
      setBudgetHistory(data);
    };

    generateHistoryData();
  }, [selectedPeriod]);

  const getProgressAnalysis = () => {
    if (budgetHistory.length < 2) return null;
    
    const latest = budgetHistory[budgetHistory.length - 1];
    const previous = budgetHistory[budgetHistory.length - 2];
    
    const savingsChange = latest.remaining - previous.remaining;
    const expenseChange = latest.totalExpenses - previous.totalExpenses;
    const incomeChange = latest.totalIncome - previous.totalIncome;
    
    return {
      savingsChange,
      expenseChange,
      incomeChange,
      isImproving: savingsChange > 0,
      trend: savingsChange > 0 ? 'positive' : 'negative'
    };
  };

  const getExpenseRecommendations = () => {
    if (budgetHistory.length === 0) return [];
    
    const latest = budgetHistory[budgetHistory.length - 1];
    const recommendations: string[] = [];
    
    // Find highest expense categories
    const sortedExpenses = Object.entries(latest.expenses)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);
    
    // Check if savings goal is not met
    if (latest.remaining < latest.savingsGoal) {
      const shortfall = latest.savingsGoal - latest.remaining;
      recommendations.push(`💡 You're $${shortfall.toFixed(2)} short of your savings goal. Consider reducing expenses in these areas:`);
      
      sortedExpenses.forEach(([category, amount], index) => {
        const percentage = (amount / latest.totalIncome * 100).toFixed(1);
        let suggestion = '';
        
        switch (category.toLowerCase()) {
          case 'food':
          case 'entertainment':
            suggestion = `🍽️ ${category}: $${amount.toFixed(2)} (${percentage}% of income) - Try meal planning and cooking at home more often`;
            break;
          case 'transport':
            suggestion = `🚗 ${category}: $${amount.toFixed(2)} (${percentage}% of income) - Consider carpooling, public transit, or combining trips`;
            break;
          case 'utilities':
            suggestion = `⚡ ${category}: $${amount.toFixed(2)} (${percentage}% of income) - Look into energy-saving measures and compare providers`;
            break;
          case 'miscellaneous':
            suggestion = `📦 ${category}: $${amount.toFixed(2)} (${percentage}% of income) - Review and categorize these expenses to identify savings opportunities`;
            break;
          default:
            suggestion = `📊 ${category}: $${amount.toFixed(2)} (${percentage}% of income) - This is your ${index === 0 ? 'highest' : index === 1 ? 'second highest' : 'third highest'} expense category`;
        }
        
        if (suggestion) recommendations.push(suggestion);
      });
    } else {
      recommendations.push(`🎉 Great job! You're meeting your savings goal. Keep up the excellent financial discipline!`);
    }
    
    return recommendations;
  };

  const analysis = getProgressAnalysis();
  const recommendations = getExpenseRecommendations();

  const chartData = budgetHistory.map(entry => ({
    ...entry,
    savingsRate: ((entry.remaining / entry.totalIncome) * 100).toFixed(1)
  }));

  const expenseBreakdown = budgetHistory.length > 0 
    ? Object.entries(budgetHistory[budgetHistory.length - 1].expenses).map(([name, value], index) => ({
        name,
        value,
        color: COLORS[index % COLORS.length]
      }))
    : [];

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, '']} />
            <Legend />
            <Bar dataKey="totalIncome" fill="#10B981" name="Income" />
            <Bar dataKey="totalExpenses" fill="#EF4444" name="Expenses" />
            <Bar dataKey="remaining" fill="#3B82F6" name="Remaining" />
          </BarChart>
        );
      case 'area':
        return (
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, '']} />
            <Legend />
            <Area type="monotone" dataKey="totalIncome" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} name="Income" />
            <Area type="monotone" dataKey="totalExpenses" stackId="2" stroke="#EF4444" fill="#EF4444" fillOpacity={0.6} name="Expenses" />
          </AreaChart>
        );
      default:
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, '']} />
            <Legend />
            <Line type="monotone" dataKey="totalIncome" stroke="#10B981" strokeWidth={3} name="Income" />
            <Line type="monotone" dataKey="totalExpenses" stroke="#EF4444" strokeWidth={3} name="Expenses" />
            <Line type="monotone" dataKey="remaining" stroke="#3B82F6" strokeWidth={3} name="Remaining" />
            <Line type="monotone" dataKey="savingsGoal" stroke="#F59E0B" strokeWidth={2} strokeDasharray="5 5" name="Savings Goal" />
          </LineChart>
        );
    }
  };

  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Activity className="w-8 h-8 text-blue-600" />
                Budget History & Analytics
              </h1>
              <p className="text-gray-600 mt-1">Track your financial progress and get personalized insights</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            Export Data
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as '3m' | '6m' | '1y')}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="3m">Last 3 Months</option>
              <option value="6m">Last 6 Months</option>
              <option value="1y">Last 12 Months</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-500" />
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as 'line' | 'bar' | 'area')}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="line">Line Chart</option>
              <option value="bar">Bar Chart</option>
              <option value="area">Area Chart</option>
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Financial Trends</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {renderChart()}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Progress Summary */}
          <div className="space-y-6">
            {/* Current Status */}
            {analysis && (
              <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  {analysis.isImproving ? (
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  )}
                  Progress Analysis
                </h3>
                <div className="space-y-3">
                  <div className={`p-3 rounded-lg ${analysis.isImproving ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <p className={`text-sm font-medium ${analysis.isImproving ? 'text-green-800' : 'text-red-800'}`}>
                      {analysis.isImproving ? '📈 Positive Trend' : '📉 Negative Trend'}
                    </p>
                    <p className={`text-xs mt-1 ${analysis.isImproving ? 'text-green-600' : 'text-red-600'}`}>
                      Savings {analysis.isImproving ? 'increased' : 'decreased'} by ${Math.abs(analysis.savingsChange).toFixed(2)} from last month
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="p-2 bg-gray-50 rounded">
                      <p className="text-gray-600">Income Change</p>
                      <p className={`font-medium ${analysis.incomeChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {analysis.incomeChange >= 0 ? '+' : ''}${analysis.incomeChange.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <p className="text-gray-600">Expense Change</p>
                      <p className={`font-medium ${analysis.expenseChange <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {analysis.expenseChange >= 0 ? '+' : ''}${analysis.expenseChange.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Expense Breakdown */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-purple-600" />
                Current Expenses
              </h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {expenseBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, '']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-1 mt-4 text-xs">
                {expenseBreakdown.slice(0, 6).map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="text-gray-600 truncate">{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-8 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-orange-600" />
            Personalized Recommendations
          </h3>
          <div className="space-y-4">
            {recommendations.map((recommendation, index) => (
              <div
                key={index}
                className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-l-4 border-blue-500"
              >
                <p className="text-gray-800 leading-relaxed">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Historical Data Table */}
        <div className="mt-8 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-600" />
            Historical Summary
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-medium text-gray-600">Month</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-600">Income</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-600">Expenses</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-600">Remaining</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-600">Goal</th>
                  <th className="text-center py-3 px-2 font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {budgetHistory.map((entry) => (
                  <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2 font-medium">{entry.date}</td>
                    <td className="py-3 px-2 text-right text-green-600">${entry.totalIncome.toFixed(2)}</td>
                    <td className="py-3 px-2 text-right text-red-600">${entry.totalExpenses.toFixed(2)}</td>
                    <td className={`py-3 px-2 text-right font-medium ${entry.remaining >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                      ${entry.remaining.toFixed(2)}
                    </td>
                    <td className="py-3 px-2 text-right text-orange-600">${entry.savingsGoal.toFixed(2)}</td>
                    <td className="py-3 px-2 text-center">
                      {entry.status === 'healthy' && <CheckCircle className="w-4 h-4 text-green-600 mx-auto" />}
                      {entry.status === 'warning' && <AlertTriangle className="w-4 h-4 text-yellow-600 mx-auto" />}
                      {entry.status === 'danger' && <TrendingDown className="w-4 h-4 text-red-600 mx-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;