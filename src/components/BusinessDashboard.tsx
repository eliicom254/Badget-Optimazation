import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  TrendingUp, 
  DollarSign, 
  FileText, 
  Calculator, 
  PieChart,
  BarChart3,
  Users,
  CreditCard,
  Target,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Download,
  Plus,
  Minus
} from 'lucide-react';
import { formatCurrency } from '../lib/currencies';

interface BusinessDashboardProps {
  user: any;
  currency: string;
}

interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense' | 'asset' | 'liability' | 'equity';
  taxDeductible: boolean;
}

interface FinancialReport {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  grossMargin: number;
  operatingMargin: number;
  cashFlow: number;
}

const BusinessDashboard: React.FC<BusinessDashboardProps> = ({ user, currency }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('current_month');
  const [newTransaction, setNewTransaction] = useState({
    description: '',
    category: '',
    amount: 0,
    type: 'expense' as 'income' | 'expense',
    taxDeductible: false
  });

  // Sample business categories
  const incomeCategories = [
    'Sales Revenue', 'Service Revenue', 'Interest Income', 'Investment Income', 'Other Income'
  ];

  const expenseCategories = [
    'Cost of Goods Sold', 'Salaries & Wages', 'Rent', 'Utilities', 'Marketing', 
    'Office Supplies', 'Professional Services', 'Insurance', 'Travel', 'Equipment',
    'Software Subscriptions', 'Taxes', 'Interest Expense', 'Other Expenses'
  ];

  useEffect(() => {
    generateSampleData();
  }, [selectedPeriod]);

  const generateSampleData = () => {
    // Generate sample transactions for demo
    const sampleTransactions: Transaction[] = [
      { id: '1', date: '2024-01-15', description: 'Product Sales', category: 'Sales Revenue', amount: 15000, type: 'income', taxDeductible: false },
      { id: '2', date: '2024-01-16', description: 'Office Rent', category: 'Rent', amount: 2500, type: 'expense', taxDeductible: true },
      { id: '3', date: '2024-01-17', description: 'Marketing Campaign', category: 'Marketing', amount: 1200, type: 'expense', taxDeductible: true },
      { id: '4', date: '2024-01-18', description: 'Consulting Services', category: 'Service Revenue', amount: 8000, type: 'income', taxDeductible: false },
      { id: '5', date: '2024-01-19', description: 'Employee Salaries', category: 'Salaries & Wages', amount: 12000, type: 'expense', taxDeductible: true },
    ];

    setTransactions(sampleTransactions);

    // Calculate financial report
    const totalRevenue = sampleTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = sampleTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const netIncome = totalRevenue - totalExpenses;
    const grossMargin = totalRevenue > 0 ? ((totalRevenue - totalExpenses) / totalRevenue) * 100 : 0;

    setReport({
      totalRevenue,
      totalExpenses,
      netIncome,
      grossMargin,
      operatingMargin: grossMargin * 0.8, // Simplified calculation
      cashFlow: netIncome * 1.1 // Simplified calculation
    });
  };

  const addTransaction = () => {
    if (newTransaction.description && newTransaction.category && newTransaction.amount > 0) {
      const transaction: Transaction = {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        description: newTransaction.description,
        category: newTransaction.category,
        amount: newTransaction.amount,
        type: newTransaction.type,
        taxDeductible: newTransaction.taxDeductible
      };

      setTransactions([transaction, ...transactions]);
      setNewTransaction({
        description: '',
        category: '',
        amount: 0,
        type: 'expense',
        taxDeductible: false
      });

      // Recalculate report
      generateSampleData();
    }
  };

  const getStatusColor = (value: number) => {
    if (value > 0) return 'text-green-600 bg-green-50 border-green-200';
    if (value < 0) return 'text-red-600 bg-red-50 border-red-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  return (
    <div className="space-y-8">
      {/* Business Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Building2 className="w-8 h-8" />
              {user?.business_name || 'Your Business'} Dashboard
            </h2>
            <p className="text-green-100 text-lg">
              Complete accounting and financial management for your business
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-green-200">Net Income (This Month)</div>
            <div className="text-3xl font-bold">
              {report ? formatCurrency(report.netIncome, currency) : formatCurrency(0, currency)}
            </div>
          </div>
        </div>
      </div>

      {/* Financial Overview */}
      {report && (
        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-gray-600">Total Revenue</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(report.totalRevenue, currency)}
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Minus className="w-5 h-5 text-red-600" />
              <span className="text-sm font-medium text-gray-600">Total Expenses</span>
            </div>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(report.totalExpenses, currency)}
            </p>
          </div>

          <div className={`rounded-xl shadow-lg p-6 border ${getStatusColor(report.netIncome)}`}>
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5" />
              <span className="text-sm font-medium">Net Income</span>
            </div>
            <p className="text-2xl font-bold">
              {formatCurrency(report.netIncome, currency)}
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-600">Gross Margin</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">
              {report.grossMargin.toFixed(1)}%
            </p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-blue-600" />
          Add Transaction
        </h3>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={newTransaction.type}
              onChange={(e) => setNewTransaction({...newTransaction, type: e.target.value as 'income' | 'expense'})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={newTransaction.category}
              onChange={(e) => setNewTransaction({...newTransaction, category: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Category</option>
              {(newTransaction.type === 'income' ? incomeCategories : expenseCategories).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              value={newTransaction.description}
              onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
              placeholder="Transaction description"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              value={newTransaction.amount || ''}
              onChange={(e) => setNewTransaction({...newTransaction, amount: parseFloat(e.target.value) || 0})}
              placeholder="0.00"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex flex-col justify-end">
            <label className="flex items-center mb-2">
              <input
                type="checkbox"
                checked={newTransaction.taxDeductible}
                onChange={(e) => setNewTransaction({...newTransaction, taxDeductible: e.target.checked})}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">Tax Deductible</span>
            </label>
            <button
              onClick={addTransaction}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Transaction
            </button>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-600" />
            Recent Transactions
          </h3>
          <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 font-medium text-gray-600">Date</th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">Description</th>
                <th className="text-left py-3 px-2 font-medium text-gray-600">Category</th>
                <th className="text-right py-3 px-2 font-medium text-gray-600">Amount</th>
                <th className="text-center py-3 px-2 font-medium text-gray-600">Tax Deductible</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 10).map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-2">{new Date(transaction.date).toLocaleDateString()}</td>
                  <td className="py-3 px-2 font-medium">{transaction.description}</td>
                  <td className="py-3 px-2 text-gray-600">{transaction.category}</td>
                  <td className={`py-3 px-2 text-right font-medium ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount, currency)}
                  </td>
                  <td className="py-3 px-2 text-center">
                    {transaction.taxDeductible ? (
                      <CheckCircle className="w-4 h-4 text-green-600 mx-auto" />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Business Insights */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-orange-600" />
            Tax Summary
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Tax Deductible Expenses</span>
              <span className="font-medium text-green-600">
                {formatCurrency(
                  transactions
                    .filter(t => t.type === 'expense' && t.taxDeductible)
                    .reduce((sum, t) => sum + t.amount, 0),
                  currency
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Estimated Tax Savings</span>
              <span className="font-medium text-blue-600">
                {formatCurrency(
                  transactions
                    .filter(t => t.type === 'expense' && t.taxDeductible)
                    .reduce((sum, t) => sum + t.amount, 0) * 0.25,
                  currency
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-600" />
            Key Metrics
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Operating Margin</span>
              <span className="font-medium text-teal-600">
                {report?.operatingMargin.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Cash Flow</span>
              <span className={`font-medium ${report && report.cashFlow > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {report ? formatCurrency(report.cashFlow, currency) : formatCurrency(0, currency)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Advice */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Your Business Financial Advisor
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                <span>Your gross margin of {report?.grossMargin.toFixed(1)}% is healthy for your industry</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <span>Consider increasing your tax-deductible expense tracking</span>
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5" />
                <span>Your cash flow is positive - consider reinvesting in growth</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Next Steps</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Set up quarterly tax payment reminders</li>
              <li>• Review and categorize all expenses for tax optimization</li>
              <li>• Consider business investment opportunities</li>
              <li>• Schedule monthly financial review meetings</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessDashboard;