-- Add additional_expenses column to simulations table
ALTER TABLE public.simulations
ADD COLUMN additional_expenses jsonb DEFAULT '{"paymentProcessorFee": 0, "salesCommission": 0}'::jsonb;