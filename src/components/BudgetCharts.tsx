import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, Activity } from 'lucide-react';
import { formatCurrency } from '../lib/currencies';

interface BudgetChartsProps {
  budgetData: {
    needs: number;
    wants: number;
    savings: number;
    method: {
      name: string;
      needs: number;
      wants: number;
      savings: number;
    };
  };
  currency: string;
  netIncome: number;
}

const COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899'];

const BudgetCharts: React.FC<BudgetChartsProps> = ({ budgetData, currency, netIncome }) => {
  const [chartType, setChartType] = useState<'pie' | 'bar' | 'line' | 'area'>('pie');

  const chartData = [
    {
      name: 'Needs',
      value: budgetData.needs,
      percentage: budgetData.method.needs * 100,
      color: COLORS[0]
    },
    {
      name: 'Wants',
      value: budgetData.wants,
      percentage: budgetData.method.wants * 100,
      color: COLORS[1]
    },
    {
      name: 'Savings',
      value: budgetData.savings,
      percentage: budgetData.method.savings * 100,
      color: COLORS[2]
    }
  ];

  const comparisonData = [
    {
      category: 'Needs',
      recommended: budgetData.needs,
      allocated: budgetData.needs,
      difference: 0
    },
    {
      category: 'Wants',
      recommended: budgetData.wants,
      allocated: budgetData.wants,
      difference: 0
    },
    {
      category: 'Savings',
      recommended: budgetData.savings,
      allocated: budgetData.savings,
      difference: 0
    }
  ];

  const trendData = Array.from({ length: 6 }, (_, i) => ({
    month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
    needs: budgetData.needs * (0.9 + Math.random() * 0.2),
    wants: budgetData.wants * (0.8 + Math.random() * 0.4),
    savings: budgetData.savings * (0.7 + Math.random() * 0.6)
  }));

  const renderChart = () => {
    switch (chartType) {
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [formatCurrency(value, currency), '']} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip formatter={(value: number) => [formatCurrency(value, currency), '']} />
              <Legend />
              <Bar dataKey="recommended" fill="#10B981" name="Recommended" />
              <Bar dataKey="allocated" fill="#3B82F6" name="Your Allocation" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value: number) => [formatCurrency(value, currency), '']} />
              <Legend />
              <Line type="monotone" dataKey="needs" stroke="#10B981" strokeWidth={3} name="Needs" />
              <Line type="monotone" dataKey="wants" stroke="#3B82F6" strokeWidth={3} name="Wants" />
              <Line type="monotone" dataKey="savings" stroke="#8B5CF6" strokeWidth={3} name="Savings" />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value: number) => [formatCurrency(value, currency), '']} />
              <Legend />
              <Area type="monotone" dataKey="needs" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} name="Needs" />
              <Area type="monotone" dataKey="wants" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} name="Wants" />
              <Area type="monotone" dataKey="savings" stackId="1" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} name="Savings" />
            </AreaChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const getChartIcon = (type: string) => {
    switch (type) {
      case 'pie': return <PieChartIcon className="w-4 h-4" />;
      case 'bar': return <BarChart3 className="w-4 h-4" />;
      case 'line': return <TrendingUp className="w-4 h-4" />;
      case 'area': return <Activity className="w-4 h-4" />;
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-lg font-semibold text-gray-900">Budget Visualization</h4>
        <div className="flex gap-2">
          {(['pie', 'bar', 'line', 'area'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setChartType(type)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                chartType === type
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {getChartIcon(type)}
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        {renderChart()}
      </div>

      {/* Chart Insights */}
      <div className="grid md:grid-cols-3 gap-4">
        {chartData.map((item, index) => (
          <div key={item.name} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-medium text-gray-900">{item.name}</span>
            </div>
            <div className="text-2xl font-bold text-gray-800 mb-1">
              {formatCurrency(item.value, currency)}
            </div>
            <div className="text-sm text-gray-600">
              {item.percentage.toFixed(1)}% of income
            </div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: item.color,
                  width: `${item.percentage}%`
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Method Summary */}
      <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
        <h5 className="font-medium text-indigo-900 mb-2">
          {budgetData.method.name} Breakdown
        </h5>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="font-bold text-green-700">{(budgetData.method.needs * 100).toFixed(0)}%</div>
            <div className="text-green-600">Needs</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-blue-700">{(budgetData.method.wants * 100).toFixed(0)}%</div>
            <div className="text-blue-600">Wants</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-purple-700">{(budgetData.method.savings * 100).toFixed(0)}%</div>
            <div className="text-purple-600">Savings</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetCharts;