// Mock Gemini AI service for investment recommendations and message analysis
// In a real implementation, you would integrate with Google's Gemini API

export interface InvestmentRecommendation {
  type: 'stocks' | 'bonds' | 'etf' | 'crypto' | 'real_estate';
  name: string;
  symbol?: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
  expectedReturn: string;
  minimumInvestment: number;
  reasoning: string;
}

export interface MessageAnalysis {
  amount: number;
  category: string;
  transactionType: 'income' | 'expense';
  merchant?: string;
  confidence: number;
  suggestions: string[];
}

export interface SpendingAnalysis {
  totalSpent: number;
  categoryBreakdown: { [category: string]: number };
  overspendingAlert: boolean;
  recommendations: string[];
  budgetComparison: {
    budgetAmount: number;
    actualAmount: number;
    variance: number;
  };
}

export class GeminiService {
  private static instance: GeminiService;

  public static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  async getInvestmentRecommendations(
    savingsAmount: number,
    riskTolerance: 'conservative' | 'moderate' | 'aggressive',
    currency: string = 'USD'
  ): Promise<InvestmentRecommendation[]> {
    // Enhanced mock implementation with more realistic data
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay

    const recommendations: InvestmentRecommendation[] = [];

    if (savingsAmount >= 100) {
      if (riskTolerance === 'conservative') {
        recommendations.push({
          type: 'bonds',
          name: 'US Treasury Bonds (10-Year)',
          description: 'Low-risk government bonds with steady, predictable returns',
          riskLevel: 'low',
          expectedReturn: '4.2-4.8% annually',
          minimumInvestment: 100,
          reasoning: 'Perfect for conservative investors seeking stable income with minimal risk. Government-backed security ensures principal protection.'
        });

        recommendations.push({
          type: 'etf',
          name: 'Vanguard S&P 500 ETF (VOO)',
          symbol: 'SPY',
          description: 'Low-cost diversified exposure to top 500 US companies',
          riskLevel: 'medium',
          expectedReturn: '9-11% annually (historical average)',
          minimumInvestment: 50,
          reasoning: 'Provides broad market exposure with lower fees (0.03% expense ratio) and lower risk than individual stocks. Historical 10-year average return of 10.5%.'
        });
      }

      if (riskTolerance === 'moderate') {
        recommendations.push({
          type: 'stocks',
          name: 'Apple Inc. (AAPL)',
          symbol: 'AAPL',
          description: 'World\'s largest technology company with strong fundamentals and dividend',
          riskLevel: 'medium',
          expectedReturn: '12-18% annually (5-year average: 15.2%)',
          minimumInvestment: 175,
          reasoning: 'Established tech giant with $3T market cap, consistent growth, and 0.5% dividend yield. Strong cash position and ecosystem lock-in.'
        });

        recommendations.push({
          type: 'etf',
          name: 'Technology Select Sector SPDR Fund (XLK)',
          symbol: 'XLK',
          description: 'Focused on technology sector with top holdings: Apple, Microsoft, NVIDIA',
          riskLevel: 'medium',
          expectedReturn: '13-19% annually (5-year average: 16.8%)',
          minimumInvestment: 75,
          reasoning: 'Capitalizes on technology sector growth with diversified holdings. Includes AI leaders and established tech giants.'
        });
      }

      if (riskTolerance === 'aggressive' && savingsAmount >= 500) {
        recommendations.push({
          type: 'stocks',
          name: 'Tesla Inc. (TSLA)',
          symbol: 'TSLA',
          description: 'Leading electric vehicle and clean energy company with autonomous driving technology',
          riskLevel: 'high',
          expectedReturn: '20-35% annually (highly volatile)',
          minimumInvestment: 245,
          reasoning: 'High growth potential in expanding EV market, energy storage, and autonomous driving. However, stock is highly volatile with beta of 2.0.'
        });

        recommendations.push({
          type: 'crypto',
          name: 'Bitcoin (BTC)',
          symbol: 'BTC',
          description: 'Leading cryptocurrency with growing institutional adoption and finite supply',
          riskLevel: 'high',
          expectedReturn: '25-50% annually (extremely volatile)',
          minimumInvestment: 100,
          reasoning: 'Digital gold with finite supply of 21M coins. Growing institutional adoption but extremely volatile. Consider only 5-10% of portfolio.'
        });
      }
    }

    if (savingsAmount >= 1000) {
      recommendations.push({
        type: 'real_estate',
        name: 'Vanguard Real Estate ETF (VNQ)',
        description: 'Diversified real estate investment trust portfolio',
        riskLevel: 'medium',
        expectedReturn: '7-12% annually plus 3-4% dividend yield',
        minimumInvestment: 1000,
        reasoning: 'Provides real estate exposure with liquidity, professional management, and attractive dividend income. Inflation hedge with diversified property types.'
      });
    }

    return recommendations.slice(0, 4); // Return top 4 recommendations
  }

  async analyzeTransactionMessage(message: string): Promise<MessageAnalysis> {
    // Mock implementation - in real app, this would call Gemini API
    await new Promise(resolve => setTimeout(resolve, 500));

    // Simple pattern matching for common transaction formats
    const patterns = [
      // M-Pesa patterns
      {
        regex: /confirmed.*?you have sent.*?ksh\s*(\d+(?:\.\d{2})?)/i,
        type: 'expense' as const,
        category: 'Transfer'
      },
      {
        regex: /confirmed.*?you have received.*?ksh\s*(\d+(?:\.\d{2})?)/i,
        type: 'income' as const,
        category: 'Transfer'
      },
      {
        regex: /paid to.*?ksh\s*(\d+(?:\.\d{2})?)/i,
        type: 'expense' as const,
        category: 'Payment'
      },
      // Bank patterns
      {
        regex: /debit.*?\$(\d+(?:\.\d{2})?)/i,
        type: 'expense' as const,
        category: 'Bank Transaction'
      },
      {
        regex: /credit.*?\$(\d+(?:\.\d{2})?)/i,
        type: 'income' as const,
        category: 'Bank Transaction'
      },
      // General patterns
      {
        regex: /spent.*?\$(\d+(?:\.\d{2})?)/i,
        type: 'expense' as const,
        category: 'Purchase'
      }
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern.regex);
      if (match) {
        const amount = parseFloat(match[1]);
        return {
          amount,
          category: pattern.category,
          transactionType: pattern.type,
          confidence: 0.85,
          suggestions: [
            `Categorized as ${pattern.category}`,
            'Consider setting up automatic categorization for similar transactions',
            'Track this expense against your budget'
          ]
        };
      }
    }

    // Fallback analysis
    const amountMatch = message.match(/(\d+(?:\.\d{2})?)/);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;

    return {
      amount,
      category: 'Uncategorized',
      transactionType: 'expense',
      confidence: 0.3,
      suggestions: [
        'Could not automatically categorize this transaction',
        'Please manually assign a category',
        'Consider using more structured transaction messages'
      ]
    };
  }

  async analyzeMonthlySpending(
    messages: string[],
    budget: { [category: string]: number }
  ): Promise<SpendingAnalysis> {
    // Mock implementation
    await new Promise(resolve => setTimeout(resolve, 1000));

    const categoryBreakdown: { [category: string]: number } = {};
    let totalSpent = 0;

    // Analyze each message
    for (const message of messages) {
      const analysis = await this.analyzeTransactionMessage(message);
      if (analysis.transactionType === 'expense') {
        categoryBreakdown[analysis.category] = (categoryBreakdown[analysis.category] || 0) + analysis.amount;
        totalSpent += analysis.amount;
      }
    }

    const budgetTotal = Object.values(budget).reduce((sum, amount) => sum + amount, 0);
    const overspendingAlert = totalSpent > budgetTotal;

    const recommendations: string[] = [];
    
    if (overspendingAlert) {
      recommendations.push(`🚨 You've overspent by $${(totalSpent - budgetTotal).toFixed(2)} this month`);
    }

    // Category-specific recommendations
    Object.entries(categoryBreakdown).forEach(([category, spent]) => {
      const budgetAmount = budget[category] || 0;
      if (spent > budgetAmount) {
        recommendations.push(`💡 Consider reducing ${category} spending by $${(spent - budgetAmount).toFixed(2)}`);
      }
    });

    if (recommendations.length === 0) {
      recommendations.push('✅ Great job staying within your budget!');
      recommendations.push('💰 Consider increasing your savings goal with the remaining budget');
    }

    return {
      totalSpent,
      categoryBreakdown,
      overspendingAlert,
      recommendations,
      budgetComparison: {
        budgetAmount: budgetTotal,
        actualAmount: totalSpent,
        variance: totalSpent - budgetTotal
      }
    };
  }
}