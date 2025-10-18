export type ExpenseCategory = 
  | 'marketing_team' 
  | 'sales_team' 
  | 'operations_team' 
  | 'software' 
  | 'tools' 
  | 'suppliers';

export type ExpenseType = 'recurring' | 'one_time';

export type RecurrenceFrequency = 'monthly' | 'quarterly' | 'semi_annual' | 'annual';

export interface FixedExpense {
  id: string;
  user_id: string;
  client_id: string;
  name: string;
  category: ExpenseCategory;
  expense_type: ExpenseType;
  expenseType?: ExpenseType; // mapped field
  amount: number;
  recurrence_frequency?: RecurrenceFrequency | null;
  recurrenceFrequency?: RecurrenceFrequency | null; // mapped field
  product_ids: string[];
  productIds?: string[]; // mapped field
  created_at?: string;
  updated_at?: string;
}
