-- Agregar campo para tipo de producto (infoproducto vs servicio)
ALTER TABLE public.products
ADD COLUMN is_service boolean DEFAULT false;