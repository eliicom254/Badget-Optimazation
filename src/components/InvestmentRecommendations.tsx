import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, AlertTriangle, Target, Star, Loader, ExternalLink, RefreshCw } from 'lucide-react';
import { GeminiService, InvestmentRecommendation } from '../lib/geminiService';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../lib/currencies';

interface InvestmentRecommendationsProps {
  savingsAmount: number;
  currency: string;
}

interface RealInvestmentData {
  symbol: string;
  name: string;
  current_price: number;
  change_percent: number;
  market_cap: number;
  sector: string;
  exchange: string;
  investment_url: string;
  broker_links: any;
}

const InvestmentRecommendations: React.FC<InvestmentRecommendationsProps> = ({
  savingsAmount,
  currency
}) => {
  const [recommendations, setRecommendations] = useState<InvestmentRecommendation[]>([]);
  const [realTimeData, setRealTimeData] = useState<RealInvestmentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [riskTolerance, setRiskTolerance] = useState<'conservative' | 'moderate' | 'aggressive'>('moderate');

  const geminiService = GeminiService.getInstance();

  useEffect(() => {
    if (savingsAmount > 0) {
      loadRecommendations();
      loadRealTimeData();
    }
  }, [savingsAmount, riskTolerance]);

  const loadRealTimeData = async () => {
    setDataLoading(true);
    try {
      const { data, error } = await supabase
        .from('investment_data')
        .select('*')
        .order('market_cap', { ascending: false })
        .limit(10);

      if (error) throw error;
      setRealTimeData(data || []);
    } catch (error) {
      console.error('Error loading real-time investment data:', error);
    } finally {
      setDataLoading(false);
    }
  };

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const recs = await geminiService.getInvestmentRecommendations(savingsAmount, riskTolerance, currency);
      setRecommendations(recs);
    } catch (error) {
      console.error('Error loading investment recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'stocks': return '📈';
      case 'bonds': return '🏛️';
      case 'etf': return '📊';
      case 'crypto': return '₿';
      case 'real_estate': return '🏠';
      default: return '💰';
    }
  };

  if (savingsAmount <= 0) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          Investment Recommendations
        </h3>
        <div className="text-center py-8">
          <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            Start saving money to get personalized investment recommendations powered by AI
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          Real-Time Investment Opportunities
        </h3>
        <div className="flex items-center gap-3">
          <button
            onClick={loadRealTimeData}
            disabled={dataLoading}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Star className="w-4 h-4" />
            Live Market Data
          </div>
        </div>
      </div>

      {/* Real-Time Investment Data */}
      {realTimeData.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Top Market Performers</h4>
          <div className="grid md:grid-cols-2 gap-4">
            {realTimeData.slice(0, 6).map((stock) => (
              <div key={stock.symbol} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h5 className="font-semibold text-gray-900">{stock.symbol}</h5>
                    <p className="text-sm text-gray-600">{stock.name}</p>
                    <p className="text-xs text-gray-500">{stock.sector} • {stock.exchange}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{formatCurrency(stock.current_price, currency)}</div>
                    <div className={`text-sm font-medium ${
                      stock.change_percent >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stock.change_percent >= 0 ? '+' : ''}{stock.change_percent.toFixed(2)}%
                    </div>
                  </div>
                </div>
                
                <div className="mb-3">
                  <div className="text-xs text-gray-500">Market Cap</div>
                  <div className="font-medium">{formatCurrency(stock.market_cap, currency)}</div>
                </div>

                <div className="flex gap-2">
                  <a
                    href={stock.investment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Details
                  </a>
                  {stock.broker_links && Object.entries(stock.broker_links).map(([broker, url]) => (
                    <a
                      key={broker}
                      href={url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                    >
                      Trade on {broker.charAt(0).toUpperCase() + broker.slice(1)}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risk Tolerance Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Risk Tolerance
        </label>
        <div className="flex gap-2">
          {(['conservative', 'moderate', 'aggressive'] as const).map((risk) => (
            <button
              key={risk}
              onClick={() => setRiskTolerance(risk)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                riskTolerance === risk
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {risk.charAt(0).toUpperCase() + risk.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Available to Invest */}
      <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          <span className="font-medium text-green-900">Available to Invest</span>
        </div>
        <p className="text-2xl font-bold text-green-700">
          {formatCurrency(savingsAmount, currency)}
        </p>
        <p className="text-sm text-green-600 mt-1">
          Based on your current savings goal progress
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader className="w-6 h-6 animate-spin text-blue-600 mr-2" />
          <span className="text-gray-600">Analyzing your profile for best investment options...</span>
        </div>
      )}

      {/* Recommendations */}
      {!loading && recommendations.length > 0 && (
        <div className="space-y-4">
          {recommendations.map((rec, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getTypeIcon(rec.type)}</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {rec.name}
                      {rec.symbol && <span className="text-gray-500 ml-2">({rec.symbol})</span>}
                    </h4>
                    <p className="text-sm text-gray-600">{rec.description}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getRiskColor(rec.riskLevel)}`}>
                  {rec.riskLevel.toUpperCase()} RISK
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <span className="text-sm text-gray-600">Expected Return</span>
                  <p className="font-medium text-green-600">{rec.expectedReturn}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Minimum Investment</span>
                  <p className="font-medium">{formatCurrency(rec.minimumInvestment, currency)}</p>
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>Why this recommendation:</strong> {rec.reasoning}
                </p>
              </div>

              {savingsAmount >= rec.minimumInvestment && (
                <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
                  <p className="text-sm text-green-700 flex items-center gap-1">
                    ✅ You can invest in this option with your current savings
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && recommendations.length === 0 && savingsAmount > 0 && (
        <div className="text-center py-8">
          <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">
            No suitable investment recommendations found for your current savings amount.
            Try saving more or adjusting your risk tolerance.
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div className="text-sm text-yellow-800">
            <strong>Investment Disclaimer:</strong> This information is for educational purposes only and should not be considered as financial advice. 
            Past performance doesn't guarantee future results. Market data may be delayed. Always consult with a qualified financial advisor before making investment decisions.
            The provided broker links are for convenience only and we do not endorse any particular broker.
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestmentRecommendations;