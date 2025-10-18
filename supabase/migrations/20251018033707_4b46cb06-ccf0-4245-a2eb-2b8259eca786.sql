-- Agregar campo de duración en meses para infoproductos
ALTER TABLE public.products
ADD COLUMN duration_months integer DEFAULT 0;