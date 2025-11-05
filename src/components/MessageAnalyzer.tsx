import React, { useState } from 'react';
import { MessageSquare, Upload, Trash2, BarChart3, AlertTriangle, CheckCircle, Loader } from 'lucide-react';
import { GeminiService, MessageAnalysis, SpendingAnalysis } from '../lib/geminiService';
import { formatCurrency } from '../lib/currencies';

interface MessageAnalyzerProps {
  currency: string;
  monthlyBudget: { [category: string]: number };
}

const MessageAnalyzer: React.FC<MessageAnalyzerProps> = ({ currency, monthlyBudget }) => {
  const [messages, setMessages] = useState<string[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [analysis, setAnalysis] = useState<SpendingAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [messageAnalyses, setMessageAnalyses] = useState<MessageAnalysis[]>([]);

  const geminiService = GeminiService.getInstance();

  const addMessage = () => {
    if (newMessage.trim()) {
      setMessages([...messages, newMessage.trim()]);
      setNewMessage('');
    }
  };

  const removeMessage = (index: number) => {
    setMessages(messages.filter((_, i) => i !== index));
  };

  const analyzeMessages = async () => {
    if (messages.length === 0) return;

    setLoading(true);
    try {
      // Analyze individual messages
      const individualAnalyses = await Promise.all(
        messages.map(msg => geminiService.analyzeTransactionMessage(msg))
      );
      setMessageAnalyses(individualAnalyses);

      // Analyze overall spending
      const spendingAnalysis = await geminiService.analyzeMonthlySpending(messages, monthlyBudget);
      setAnalysis(spendingAnalysis);
    } catch (error) {
      console.error('Error analyzing messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sampleMessages = [
    "Confirmed. You have sent KSh 1,200.00 to JANE DOE 0722123456. Your M-PESA balance is KSh 8,500.00",
    "Confirmed. KSh 450.00 paid to SUPERMARKET XYZ. Transaction cost KSh 0.00. Your M-PESA balance is KSh 8,050.00",
    "You have received KSh 15,000.00 from JOHN SMITH 0733456789. Your M-PESA balance is KSh 23,050.00",
    "Debit: $89.50 - RESTAURANT ABC - Available balance: $2,450.30",
    "Credit: $2,500.00 - SALARY DEPOSIT - Available balance: $4,950.30"
  ];

  const addSampleMessage = (message: string) => {
    setMessages([...messages, message]);
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-purple-600" />
        Transaction Message Analyzer
      </h3>

      {/* Message Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Transaction Messages (M-Pesa, Bank SMS, etc.)
        </label>
        <div className="flex gap-2">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Paste your transaction message here..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            rows={3}
          />
          <button
            onClick={addMessage}
            disabled={!newMessage.trim()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      {/* Sample Messages */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Sample Messages (Click to Add)</h4>
        <div className="space-y-2">
          {sampleMessages.map((message, index) => (
            <button
              key={index}
              onClick={() => addSampleMessage(message)}
              className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-sm border border-gray-200"
            >
              {message}
            </button>
          ))}
        </div>
      </div>

      {/* Added Messages */}
      {messages.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            Added Messages ({messages.length})
          </h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {messages.map((message, index) => (
              <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <span className="text-xs text-blue-600 font-medium mt-1">#{index + 1}</span>
                <p className="flex-1 text-sm text-blue-800">{message}</p>
                <button
                  onClick={() => removeMessage(index)}
                  className="p-1 text-red-500 hover:bg-red-100 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analyze Button */}
      {messages.length > 0 && (
        <div className="mb-6">
          <button
            onClick={analyzeMessages}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <BarChart3 className="w-5 h-5" />
                Analyze Messages with Gemini AI
              </>
            )}
          </button>
        </div>
      )}

      {/* Individual Message Analysis */}
      {messageAnalyses.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Individual Transaction Analysis</h4>
          <div className="space-y-3">
            {messageAnalyses.map((msgAnalysis, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">#{index + 1}</span>
                    <span className={`text-sm font-medium ${
                      msgAnalysis.transactionType === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {msgAnalysis.transactionType === 'income' ? '+' : '-'}{formatCurrency(msgAnalysis.amount, currency)}
                    </span>
                    <span className="text-sm text-gray-600">• {msgAnalysis.category}</span>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded ${
                    msgAnalysis.confidence > 0.7 ? 'bg-green-100 text-green-700' : 
                    msgAnalysis.confidence > 0.4 ? 'bg-yellow-100 text-yellow-700' : 
                    'bg-red-100 text-red-700'
                  }`}>
                    {Math.round(msgAnalysis.confidence * 100)}% confidence
                  </div>
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  {msgAnalysis.suggestions.map((suggestion, i) => (
                    <p key={i}>• {suggestion}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Overall Analysis */}
      {analysis && (
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            AI-Powered Spending Analysis
          </h4>

          {/* Summary Cards */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="text-sm text-red-600 font-medium">Total Spent</div>
              <div className="text-2xl font-bold text-red-700">
                {formatCurrency(analysis.totalSpent, currency)}
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm text-blue-600 font-medium">Budget</div>
              <div className="text-2xl font-bold text-blue-700">
                {formatCurrency(analysis.budgetComparison.budgetAmount, currency)}
              </div>
            </div>
            <div className={`p-4 rounded-lg border ${
              analysis.budgetComparison.variance <= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
            }`}>
              <div className={`text-sm font-medium ${
                analysis.budgetComparison.variance <= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {analysis.budgetComparison.variance <= 0 ? 'Under Budget' : 'Over Budget'}
              </div>
              <div className={`text-2xl font-bold ${
                analysis.budgetComparison.variance <= 0 ? 'text-green-700' : 'text-red-700'
              }`}>
                {formatCurrency(Math.abs(analysis.budgetComparison.variance), currency)}
              </div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h5 className="font-medium text-gray-900 mb-3">Spending by Category</h5>
            <div className="space-y-2">
              {Object.entries(analysis.categoryBreakdown).map(([category, amount]) => (
                <div key={category} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">{category}</span>
                  <span className="font-medium">{formatCurrency(amount, currency)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommendations */}
          <div className={`p-4 rounded-lg border ${
            analysis.overspendingAlert ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
          }`}>
            <div className="flex items-center gap-2 mb-3">
              {analysis.overspendingAlert ? (
                <AlertTriangle className="w-5 h-5 text-red-600" />
              ) : (
                <CheckCircle className="w-5 h-5 text-green-600" />
              )}
              <h5 className={`font-medium ${
                analysis.overspendingAlert ? 'text-red-900' : 'text-green-900'
              }`}>
                AI Recommendations
              </h5>
            </div>
            <div className="space-y-2">
              {analysis.recommendations.map((rec, index) => (
                <p key={index} className={`text-sm ${
                  analysis.overspendingAlert ? 'text-red-800' : 'text-green-800'
                }`}>
                  {rec}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageAnalyzer;