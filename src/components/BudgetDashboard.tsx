import React, { useState, useEffect } from 'react';
import { Disclosure } from '@headlessui/react';
import InvestmentRecommendations from './InvestmentRecommendations';
import MessageAnalyzer from './MessageAnalyzer';
import BudgetCharts from './BudgetCharts';
import CurrencySelector from './CurrencySelector';
import { BudgetData } from '../lib/supabase';
import {
  Calculator,
  Target,
  TrendingUp,
  PieChart,
  Calendar,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  TrendingDown,
  Plus,
  Minus,
  BarChart3,
  Lightbulb,
  Star,
  Award,
  ChevronDown,
  Save,
  Edit,
  Trash2
} from 'lucide-react';
import { formatCurrency } from '../lib/currencies';

interface BudgetDashboardProps {
  user: any;
  incomes: any[];
  expenses: any[];
  savingsGoal: number;
  analysis: any;
  onCurrencyChange: (currency: string) => void;
  onLoadBudget: (userId: string) => Promise<void>;
  onSaveBudget: (budgetData: BudgetData) => Promise<boolean>;
}

interface IncomeSource {
  name: string;
  amount: number;
}

interface Expense {
  category: string;
  amount: number;
}

interface Goal {
  id: number;
  title: string;
  target: number;
  current: number;
  category: string;
}

const BudgetDashboard: React.FC<BudgetDashboardProps> = ({
  user,
  incomes,
  expenses,
  savingsGoal,
  analysis,
  onCurrencyChange,
  onLoadBudget,
  onSaveBudget
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('50-30-20');
  const [userCurrency, setUserCurrency] = useState<string>(user?.preferred_currency || 'USD');
  const [goals, setGoals] = useState<Goal[]>([
    { id: 1, title: 'Emergency Fund', target: 5000, current: 1200, category: 'savings' },
    { id: 2, title: 'Vacation Fund', target: 2000, current: 450, category: 'lifestyle' },
    { id: 3, title: 'New Car', target: 15000, current: 3200, category: 'major_purchase' }
  ]);

  // Editing state
  const [editingIncomes, setEditingIncomes] = useState<IncomeSource[]>(incomes);
  const [editingExpenses, setEditingExpenses] = useState<Expense[]>(expenses);
  const [editingSavingsGoal, setEditingSavingsGoal] = useState<number>(savingsGoal);
  const [editingGoals, setEditingGoals] = useState<Goal[]>(goals);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditingIncomes(incomes);
    setEditingExpenses(expenses);
    setEditingSavingsGoal(savingsGoal);
  }, [incomes, expenses, savingsGoal]);

  const budgetingMethods = {
    '50-30-20': {
      name: '50/30/20 Rule',
      description: '50% needs, 30% wants, 20% savings',
      needs: 0.5,
      wants: 0.3,
      savings: 0.2
    },
    '60-20-20': {
      name: '60/20/20 Rule',
      description: '60% needs, 20% wants, 20% savings',
      needs: 0.6,
      wants: 0.2,
      savings: 0.2
    },
    'zero-based': {
      name: 'Zero-Based Budget',
      description: 'Every dollar has a purpose',
      needs: 0.6,
      wants: 0.2,
      savings: 0.2
    },
    'envelope': {
      name: 'Envelope Method',
      description: 'Allocate cash to categories',
      needs: 0.55,
      wants: 0.25,
      savings: 0.2
    }
  };

  const calculateNetIncome = () => {
    const grossIncome = editingIncomes.reduce((sum, income) => sum + (income.amount || 0), 0);
    const estimatedTaxes = grossIncome * 0.22; // Rough estimate
    const netIncome = grossIncome - estimatedTaxes;

    return {
      gross: grossIncome,
      taxes: estimatedTaxes,
      net: netIncome
    };
  };

  const getSpendingInsights = () => {
    const totalExpenses = editingExpenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
    const netIncome = calculateNetIncome().net;

    const categorySpending = editingExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + (expense.amount || 0);
      return acc;
    }, {} as Record<string, number>);

    const topCategories = Object.entries(categorySpending)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);

    return {
      totalExpenses,
      spendingRate: netIncome > 0 ? (totalExpenses / netIncome) * 100 : 0,
      topCategories,
      categorySpending
    };
  };

  const getBudgetMethodRecommendation = () => {
    const method = budgetingMethods[selectedMethod as keyof typeof budgetingMethods];
    const netIncome = calculateNetIncome().net;

    return {
      needs: netIncome * method.needs,
      wants: netIncome * method.wants,
      savings: netIncome * method.savings,
      method
    };
  };

  const getGoalProgress = (goal: Goal) => {
    return Math.min((goal.current / goal.target) * 100, 100);
  };

  const handleCurrencyChange = (currency: string) => {
    setUserCurrency(currency);
    onCurrencyChange(currency);
  };

  const handleSaveChanges = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const totalIncome = editingIncomes.reduce((sum, income) => sum + income.amount, 0);
      const totalExpenses = editingExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const remaining = totalIncome - totalExpenses - editingSavingsGoal;

      const budgetData: BudgetData = {
        user_id: user.id,
        date: new Date().toISOString().slice(0, 7), // YYYY-MM
        total_income: totalIncome,
        total_expenses: totalExpenses,
        remaining,
        savings_goal: editingSavingsGoal,
        income_sources: editingIncomes,
        expenses: editingExpenses,
        goals: editingGoals,
        status: 'active'
      };

      const success = await onSaveBudget(budgetData);
      if (success) {
        setIsEditing(false);
        setGoals(editingGoals); // Update display goals
      }
    } catch (error) {
      console.error('Error saving budget:', error);
    } finally {
      setSaving(false);
    }
  };

  const addIncomeSource = () => {
    setEditingIncomes([...editingIncomes, { name: '', amount: 0 }]);
  };

  const updateIncomeSource = (index: number, field: keyof IncomeSource, value: string | number) => {
    const updated = [...editingIncomes];
    updated[index] = { ...updated[index], [field]: value };
    setEditingIncomes(updated);
  };

  const removeIncomeSource = (index: number) => {
    setEditingIncomes(editingIncomes.filter((_, i) => i !== index));
  };

  const addExpense = () => {
    setEditingExpenses([...editingExpenses, { category: '', amount: 0 }]);
  };

  const updateExpense = (index: number, field: keyof Expense, value: string | number) => {
    const updated = [...editingExpenses];
    updated[index] = { ...updated[index], [field]: value };
    setEditingExpenses(updated);
  };

  const removeExpense = (index: number) => {
    setEditingExpenses(editingExpenses.filter((_, i) => i !== index));
  };

  const updateGoal = (index: number, field: keyof Goal, value: string | number) => {
    const updated = [...editingGoals];
    updated[index] = { ...updated[index], [field]: value };
    setEditingGoals(updated);
  };

  const monthlyBudget = editingExpenses.reduce((acc, expense) => {
    acc[expense.category] = expense.amount || 0;
    return acc;
  }, {} as { [category: string]: number });

  const netIncomeData = calculateNetIncome();
  const spendingInsights = getSpendingInsights();
  const budgetRecommendation = getBudgetMethodRecommendation();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">
              Welcome back, {user?.display_name || user?.email?.split('@')[0] || 'User'}! 👋
            </h2>
            <p className="text-blue-100 text-lg">
              Let's review your financial progress and optimize your budget
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-200">Net Monthly Income</div>
            <div className="text-3xl font-bold">{formatCurrency(netIncomeData.net, userCurrency)}</div>
            {user && (
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  {isEditing ? 'Cancel Edit' : 'Edit Budget'}
                </button>
                {isEditing && (
                  <button
                    onClick={handleSaveChanges}
                    disabled={saving}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Currency Selector */}
      <CurrencySelector
        selectedCurrency={userCurrency}
        onCurrencyChange={handleCurrencyChange}
        className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100"
      />

      {/* 1. Net Income Calculator */}
      <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-green-600" />
          1. Net Income Calculation
        </h3>

        {isEditing ? (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Income Sources</h4>
            {editingIncomes.map((income, index) => (
              <div key={index} className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Income source"
                  value={income.name}
                  onChange={(e) => updateIncomeSource(index, 'name', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={income.amount}
                  onChange={(e) => updateIncomeSource(index, 'amount', parseFloat(e.target.value) || 0)}
                  className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={() => removeIncomeSource(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              onClick={addIncomeSource}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
            >
              <Plus className="w-4 h-4" />
              Add Income Source
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="text-sm text-green-600 font-medium">Gross Income</div>
              <div className="text-2xl font-bold text-green-700">{formatCurrency(netIncomeData.gross, userCurrency)}</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <div className="text-sm text-red-600 font-medium">Est. Taxes (22%)</div>
              <div className="text-2xl font-bold text-red-700">-{formatCurrency(netIncomeData.taxes, userCurrency)}</div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="text-sm text-blue-600 font-medium">Net Income</div>
              <div className="text-2xl font-bold text-blue-700">{formatCurrency(netIncomeData.net, userCurrency)}</div>
            </div>
          </div>
        )}

        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            💡 <strong>Tip:</strong> Your net income is what you actually have available for budgeting after taxes.
            This calculation uses a 22% tax estimate - adjust based on your actual tax situation.
          </p>
        </div>
      </div>

      {/* 2. Spending Tracker */}
      <Disclosure as="div" defaultOpen className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100">
        <Disclosure.Button className="flex w-full justify-between rounded-t-lg px-4 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-50 focus:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-opacity-75 transition-colors">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-purple-600" />
            2. Spending Analysis
          </div>
          <ChevronDown className="w-5 h-5 text-gray-500" />
        </Disclosure.Button>
        <Disclosure.Panel className="px-4 pt-4 pb-2 text-sm text-gray-500">
          {isEditing ? (
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Expenses</h4>
              {editingExpenses.map((expense, index) => (
                <div key={index} className="flex gap-4 items-center">
                  <input
                    type="text"
                    placeholder="Category"
                    value={expense.category}
                    onChange={(e) => updateExpense(index, 'category', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Amount"
                    value={expense.amount}
                    onChange={(e) => updateExpense(index, 'amount', parseFloat(e.target.value) || 0)}
                    className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => removeExpense(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={addExpense}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
                Add Expense
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="hover:scale-105 transition-transform duration-200">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-600">Spending Rate</span>
                    <span className={`text-sm font-bold ${spendingInsights.spendingRate > 80 ? 'text-red-600' : spendingInsights.spendingRate > 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {spendingInsights.spendingRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${spendingInsights.spendingRate > 80 ? 'bg-red-500' : spendingInsights.spendingRate > 60 ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${Math.min(spendingInsights.spendingRate, 100)}%` }}
                    />
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  You're spending <strong>{formatCurrency(spendingInsights.totalExpenses, userCurrency)}</strong> of your
                  <strong> {formatCurrency(netIncomeData.net, userCurrency)}</strong> net income
                </div>
              </div>
              <div className="hover:scale-105 transition-transform duration-200">
                <h4 className="font-medium text-gray-900 mb-3">Top Spending Categories</h4>
                <div className="space-y-2">
                  {spendingInsights.topCategories.map(([category, amount], index) => (
                    <div key={category} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">{index + 1}. {category}</span>
                      <span className="font-medium">{formatCurrency(amount, userCurrency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Disclosure.Panel>
      </Disclosure>

      {/* 3. Goals Setting */}
      <Disclosure as="div" defaultOpen className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100">
        <Disclosure.Button className="flex w-full justify-between rounded-t-lg px-4 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-50 focus:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-opacity-75 transition-colors">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-orange-600" />
            3. Financial Goals
          </div>
          <ChevronDown className="w-5 h-5 text-gray-500" />
        </Disclosure.Button>
        <Disclosure.Panel className="px-4 pt-4 pb-2 text-sm text-gray-500">
          {isEditing ? (
            <div className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Savings Goal</label>
                  <input
                    type="number"
                    value={editingSavingsGoal}
                    onChange={(e) => setEditingSavingsGoal(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Monthly savings goal"
                  />
                </div>
              </div>
              <h4 className="font-medium text-gray-900">Goals</h4>
              {editingGoals.map((goal, index) => (
                <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Goal title"
                      value={goal.title}
                      onChange={(e) => updateGoal(index, 'title', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <select
                      value={goal.category}
                      onChange={(e) => updateGoal(index, 'category', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="savings">Savings</option>
                      <option value="lifestyle">Lifestyle</option>
                      <option value="major_purchase">Major Purchase</option>
                      <option value="debt">Debt</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Current amount"
                      value={goal.current}
                      onChange={(e) => updateGoal(index, 'current', parseFloat(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="Target amount"
                      value={goal.target}
                      onChange={(e) => updateGoal(index, 'target', parseFloat(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {goals.map((goal) => (
                <div key={goal.id} className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-lg border border-orange-200 hover:scale-105 transition-transform duration-200">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{goal.title}</h4>
                    <Award className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="mb-3">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>{formatCurrency(goal.current, userCurrency)}</span>
                      <span>{formatCurrency(goal.target, userCurrency)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${getGoalProgress(goal)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {getGoalProgress(goal).toFixed(1)}% complete
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              🎯 <strong>SMART Goals:</strong> Make your goals Specific, Measurable, Achievable, Relevant, and Time-bound for better success rates.
            </p>
          </div>
        </Disclosure.Panel>
      </Disclosure>

      {/* 4. Budgeting Methods */}
      <Disclosure as="div" defaultOpen className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100">
        <Disclosure.Button className="flex w-full justify-between rounded-t-lg px-4 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-50 focus:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-opacity-75 transition-colors">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            4. Budgeting Method Recommendation
          </div>
          <ChevronDown className="w-5 h-5 text-gray-500" />
        </Disclosure.Button>
        <Disclosure.Panel className="px-4 pt-4 pb-2 text-sm text-gray-500">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Choose Your Budgeting Method:</label>
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-transparent hover:scale-105 transition-transform duration-200"
            >
              {Object.entries(budgetingMethods).map(([key, method]) => (
                <option key={key} value={key}>
                  {method.name} - {method.description}
                </option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200 hover:scale-105 transition-transform duration-200">
              <div className="text-sm text-green-600 font-medium">Needs ({(budgetRecommendation.method.needs * 100)}%)</div>
              <div className="text-xl font-bold text-green-700">{formatCurrency(budgetRecommendation.needs, userCurrency)}</div>
              <div className="text-xs text-green-600 mt-1">Housing, utilities, groceries</div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 hover:scale-105 transition-transform duration-200">
              <div className="text-sm text-blue-600 font-medium">Wants ({(budgetRecommendation.method.wants * 100)}%)</div>
              <div className="text-xl font-bold text-blue-700">{formatCurrency(budgetRecommendation.wants, userCurrency)}</div>
              <div className="text-xs text-blue-600 mt-1">Entertainment, dining out</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 hover:scale-105 transition-transform duration-200">
              <div className="text-sm text-purple-600 font-medium">Savings ({(budgetRecommendation.method.savings * 100)}%)</div>
              <div className="text-xl font-bold text-purple-700">{formatCurrency(budgetRecommendation.savings, userCurrency)}</div>
              <div className="text-xs text-purple-600 mt-1">Emergency fund, investments</div>
            </div>
          </div>

          <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
            <p className="text-sm text-indigo-800">
              📊 <strong>{budgetRecommendation.method.name}:</strong> {budgetRecommendation.method.description}
            </p>
          </div>
        </Disclosure.Panel>
      </Disclosure>

      {/* Budget Charts */}
      <BudgetCharts
        budgetData={budgetRecommendation}
        currency={userCurrency}
        netIncome={netIncomeData.net}
      />

      {/* Investment Recommendations */}
      <InvestmentRecommendations
        savingsAmount={analysis?.remaining || 0}
        currency={userCurrency}
      />

      {/* Message Analyzer */}
      <MessageAnalyzer
        currency={userCurrency}
        monthlyBudget={monthlyBudget}
      />

      {/* 5. Budget Review Schedule */}
      <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-600" />
          5. Budget Review Schedule
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Recommended Review Frequency</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-teal-50 rounded-lg border border-teal-200">
                <CheckCircle className="w-5 h-5 text-teal-600" />
                <div>
                  <div className="font-medium text-teal-900">Weekly Check-ins</div>
                  <div className="text-sm text-teal-700">Review spending and adjust categories</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <Star className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="font-medium text-blue-900">Monthly Deep Dive</div>
                  <div className="text-sm text-blue-700">Analyze trends and update goals</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <div>
                  <div className="font-medium text-purple-900">Quarterly Planning</div>
                  <div className="text-sm text-purple-700">Adjust strategy and long-term goals</div>
                </div>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Key Review Questions</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">•</span>
                <span>Are you staying within your budget categories?</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">•</span>
                <span>Have your income or expenses changed significantly?</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">•</span>
                <span>Are you making progress toward your financial goals?</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">•</span>
                <span>Do any budget categories need adjustment?</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">•</span>
                <span>What unexpected expenses occurred this period?</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetDashboard;
