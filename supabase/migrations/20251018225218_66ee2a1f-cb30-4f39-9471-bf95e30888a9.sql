-- Add upsell_product_id column to goals table
ALTER TABLE public.goals
ADD COLUMN upsell_product_id UUID REFERENCES public.products(id),
ADD COLUMN upsell_conversion_rate NUMERIC DEFAULT 0;