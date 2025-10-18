-- Agregar campos de implementación y recurrencia a la tabla products
ALTER TABLE public.products
ADD COLUMN implementation_fee numeric DEFAULT 0,
ADD COLUMN implementation_months integer DEFAULT 0,
ADD COLUMN has_recurring boolean DEFAULT false,
ADD COLUMN recurring_amount numeric DEFAULT 0,
ADD COLUMN recurring_months integer DEFAULT 0;