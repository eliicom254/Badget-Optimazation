import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { User } from '@supabase/supabase-js';
import { supabase, BudgetData, loadBudgetData, saveBudgetData } from './lib/supabase';
import AuthModal from './components/AuthModal';
import BudgetDashboard from './components/BudgetDashboard';
import BusinessDashboard from './components/BusinessDashboard';
import HistoryPage from './components/HistoryPage';
import UserProfile from './components/UserProfile';
import AnimatedBackground from './components/AnimatedBackground';
import { Calculator, History, User as UserIcon, LogOut, TrendingUp } from 'lucide-react';

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [currentBudget, setCurrentBudget] = useState<BudgetData | null>(null);
  const [incomes, setIncomes] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [savingsGoal, setSavingsGoal] = useState<number>(0);
  const [budgetAnalysis, setBudgetAnalysis] = useState<any>(null);
  const [preferredCurrency, setPreferredCurrency] = useState<string>('USD');

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
        navigate('/dashboard');
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
        navigate('/dashboard');
      } else {
        setUserProfile(null);
        setCurrentBudget(null);
        setIncomes([]);
        setExpenses([]);
        setSavingsGoal(0);
        navigate('/');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        return;
      }

      if (data) {
        setUserProfile(data);
        setPreferredCurrency(data.preferred_currency || 'USD');
        // Load budget data after profile
        loadBudget(userId);
      }
    } catch (error) {
      // Silently handle profile loading errors
    }
  };

  const loadBudget = async (userId: string) => {
    const budget = await loadBudgetData(userId);
    if (budget) {
      setCurrentBudget(budget);
      setIncomes(budget.income_sources || []);
      setExpenses(budget.expenses || []);
      setSavingsGoal(budget.savings_goal || 0);
    }
  };

  const saveBudget = async (budgetData: BudgetData): Promise<boolean> => {
    const success = await saveBudgetData(budgetData);
    if (success && user) {
      await loadBudget(user.id);
    }
    return success;
  };

  const handleCurrencyChange = (currency: string) => {
    setPreferredCurrency(currency);
    if (userProfile) {
      supabase
        .from('user_profiles')
        .update({ preferred_currency: currency })
        .eq('id', userProfile.id);
    }
  };

  const getPageThemeClass = () => {
    switch (location.pathname) {
      case '/':
      case '/budget':
        return 'from-green-50 via-beige-50 to-emerald-50';
      case '/dashboard':
        return 'from-blue-50 via-indigo-50 to-purple-50';
      case '/history':
        return 'from-purple-50 via-indigo-50 to-blue-50';
      default:
        return 'from-blue-50 to-indigo-100';
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getPageThemeClass()}`}>
      <AnimatedBackground />
      <header className="relative z-10 bg-white/80 backdrop-blur-md border-b border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Badget</h1>
            </div>

            <div className="flex items-center space-x-6">
              {user ? (
                <>
                  <nav className="hidden md:flex space-x-8">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      className={`px-3 py-2 rounded-full font-medium transition-colors ${
                        location.pathname === '/' || location.pathname === '/budget'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                      onClick={() => navigate('/')}
                    >
                      <Calculator className="h-4 w-4 inline mr-1" />
                      Budget
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      className={`px-3 py-2 rounded-full font-medium transition-colors ${
                        location.pathname === '/dashboard'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                      onClick={() => navigate('/dashboard')}
                    >
                      <TrendingUp className="h-4 w-4 inline mr-1" />
                      Dashboard
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      className={`px-3 py-2 rounded-full font-medium transition-colors ${
                        location.pathname === '/history'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                      onClick={() => navigate('/history')}
                    >
                      <History className="h-4 w-4 inline mr-1" />
                      History
                    </motion.button>
                  </nav>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowProfile(true)}
                      className="flex items-center space-x-2 bg-white rounded-full p-1 shadow-sm hover:shadow-md transition-shadow"
                    >
                      {userProfile?.profile_photo ? (
                        <img
                          src={userProfile.profile_photo}
                          alt="Profile"
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <UserIcon className="h-8 w-8 text-gray-400 bg-gray-100 rounded-full p-1" />
                      )}
                      <span className="text-sm font-medium text-gray-700 pr-2">
                        {userProfile?.display_name || user.email?.split('@')[0] || 'User'}
                      </span>
                    </button>

                    <button
                      onClick={handleSignOut}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Sign Out"
                    >
                      <LogOut className="h-5 w-5" />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={() => setShowAuth(true)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                user ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <motion.div
                    initial={{ opacity: 0, rotateY: -90 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={{ opacity: 0, rotateY: 90 }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    style={{ transformStyle: "preserve-3d", perspective: 1000 }}
                  >
                    <BudgetDashboard
                      user={null}
                      incomes={incomes}
                      expenses={expenses}
                      savingsGoal={savingsGoal}
                      analysis={budgetAnalysis}
                      onCurrencyChange={handleCurrencyChange}
                      onLoadBudget={loadBudget}
                      onSaveBudget={saveBudget}
                    />
                  </motion.div>
                )
              }
            />
            <Route
              path="/dashboard"
              element={
                user ? (
                  <motion.div
                    initial={{ opacity: 0, rotateY: -90 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={{ opacity: 0, rotateY: 90 }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    style={{ transformStyle: "preserve-3d", perspective: 1000 }}
                  >
                    {userProfile?.account_type === 'business' ? (
                      <BusinessDashboard user={userProfile} currency={preferredCurrency} />
                    ) : (
                      <BudgetDashboard
                        user={userProfile}
                        incomes={incomes}
                        expenses={expenses}
                        savingsGoal={savingsGoal}
                        analysis={budgetAnalysis}
                        onCurrencyChange={handleCurrencyChange}
                        onLoadBudget={loadBudget}
                        onSaveBudget={saveBudget}
                      />
                    )}
                  </motion.div>
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/history"
              element={
                user ? (
                  <motion.div
                    initial={{ opacity: 0, rotateY: -90 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={{ opacity: 0, rotateY: 90 }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    style={{ transformStyle: "preserve-3d", perspective: 1000 }}
                  >
                    <HistoryPage onBack={() => navigate('/dashboard')} user={user} />
                  </motion.div>
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Modals */}
      {showAuth && (
        <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      )}

      {showProfile && user && (
        <UserProfile
          isOpen={showProfile}
          onClose={() => setShowProfile(false)}
          user={user}
          onProfileUpdate={loadUserProfile}
        />
      )}
    </div>
  );
}

export default App;
