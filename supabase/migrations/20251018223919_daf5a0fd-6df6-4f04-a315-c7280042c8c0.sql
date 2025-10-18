-- Create enum for expense categories
CREATE TYPE public.expense_category AS ENUM (
  'marketing_team',
  'sales_team',
  'operations_team',
  'software',
  'tools',
  'suppliers'
);

-- Create enum for expense type
CREATE TYPE public.expense_type AS ENUM ('recurring', 'one_time');

-- Create enum for recurrence frequency
CREATE TYPE public.recurrence_frequency AS ENUM ('monthly', 'quarterly', 'semi_annual', 'annual');

-- Create fixed_expenses table
CREATE TABLE public.fixed_expenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  client_id UUID NOT NULL,
  name TEXT NOT NULL,
  category expense_category NOT NULL,
  expense_type expense_type NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  recurrence_frequency recurrence_frequency,
  product_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.fixed_expenses ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own fixed expenses"
ON public.fixed_expenses
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own fixed expenses"
ON public.fixed_expenses
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own fixed expenses"
ON public.fixed_expenses
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own fixed expenses"
ON public.fixed_expenses
FOR DELETE
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_fixed_expenses_updated_at
BEFORE UPDATE ON public.fixed_expenses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();