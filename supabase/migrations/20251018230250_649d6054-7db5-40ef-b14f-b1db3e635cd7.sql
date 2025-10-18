-- Add churn_rate field to products table for subscription products
ALTER TABLE public.products
ADD COLUMN churn_rate numeric DEFAULT 0;

COMMENT ON COLUMN public.products.churn_rate IS 'Monthly churn rate (percentage) for subscription products';