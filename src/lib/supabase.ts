import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ytntstqijzkouqbtkzco.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0bnRzdHFpanprb3VxYnRremNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5NjA0MTIsImV4cCI6MjA3NDUzNjQxMn0.u-Vg_lbvDNjRSb9rrkAWNmRSGyDC4yRX1T36iGFQNBE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for our database
export interface BudgetData {
  id?: string;
  user_id: string;
  date: string;
  total_income: number;
  total_expenses: number;
  remaining: number;
  savings_goal: number;
  income_sources: any[];
  expenses: any[];
  goals?: any[];
  status: string;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  display_name?: string;
  profile_photo?: string;
  phone?: string;
  date_of_birth?: string;
  occupation?: string;
  reminder_frequency?: string;
  reminder_time?: string;
  created_at?: string;
  updated_at?: string;
}

// Helper functions for budget data
export const loadBudgetData = async (userId: string, date?: string): Promise<BudgetData | null> => {
  const queryDate = date || new Date().toISOString().slice(0, 7); // YYYY-MM format
  const { data, error } = await supabase
    .from('budget_data')
    .select('*')
    .eq('user_id', userId)
    .eq('date', queryDate)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
    console.error('Error loading budget data:', error);
    return null;
  }

  return data;
};

export const saveBudgetData = async (budgetData: BudgetData): Promise<boolean> => {
  const { error } = await supabase
    .from('budget_data')
    .upsert(budgetData, { onConflict: 'user_id,date' });

  if (error) {
    console.error('Error saving budget data:', error);
    return false;
  }

  return true;
};
