-- Create enum for task priority
CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high');

-- Create enum for task status
CREATE TYPE public.task_status AS ENUM ('todo', 'in_progress', 'done');

-- Create task_templates table
CREATE TABLE public.task_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  element_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  priority task_priority NOT NULL DEFAULT 'medium',
  order_index INTEGER NOT NULL DEFAULT 0,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create node_tasks table
CREATE TABLE public.node_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  simulation_id UUID NOT NULL REFERENCES public.simulations(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status task_status NOT NULL DEFAULT 'todo',
  priority task_priority NOT NULL DEFAULT 'medium',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.task_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.node_tasks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for task_templates
CREATE POLICY "Users can view their own templates and defaults"
ON public.task_templates FOR SELECT
USING (is_default = true OR auth.uid() = user_id);

CREATE POLICY "Users can create their own templates"
ON public.task_templates FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own templates"
ON public.task_templates FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own templates"
ON public.task_templates FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for node_tasks
CREATE POLICY "Users can view their own tasks"
ON public.node_tasks FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tasks"
ON public.node_tasks FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
ON public.node_tasks FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks"
ON public.node_tasks FOR DELETE
USING (auth.uid() = user_id);

-- Create triggers for updated_at
CREATE TRIGGER update_task_templates_updated_at
BEFORE UPDATE ON public.task_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_node_tasks_updated_at
BEFORE UPDATE ON public.node_tasks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Seed default templates for Meta Ads
INSERT INTO public.task_templates (element_type, title, description, priority, order_index, is_default) VALUES
('meta-ads', 'Configurar cuenta publicitaria', 'Crear y configurar la cuenta de Meta Business Manager', 'high', 1, true),
('meta-ads', 'Crear audiencia objetivo', 'Definir el público objetivo usando datos demográficos e intereses', 'high', 2, true),
('meta-ads', 'Diseñar creativos', 'Crear imágenes, videos y textos para los anuncios', 'medium', 3, true),
('meta-ads', 'Configurar píxel de conversión', 'Instalar y verificar el píxel de Meta en el sitio web', 'medium', 4, true),
('meta-ads', 'Lanzar campaña inicial', 'Configurar presupuesto y programar la primera campaña', 'high', 5, true);

-- Seed default templates for Google Ads
INSERT INTO public.task_templates (element_type, title, description, priority, order_index, is_default) VALUES
('google-ads', 'Configurar cuenta de Google Ads', 'Crear cuenta y vincular método de pago', 'high', 1, true),
('google-ads', 'Investigación de palabras clave', 'Usar Keyword Planner para encontrar términos relevantes', 'high', 2, true),
('google-ads', 'Crear grupos de anuncios', 'Organizar campañas por temas y palabras clave', 'medium', 3, true),
('google-ads', 'Escribir anuncios de texto', 'Redactar títulos y descripciones persuasivas', 'medium', 4, true),
('google-ads', 'Configurar tracking de conversiones', 'Instalar etiquetas de seguimiento en el sitio', 'high', 5, true);

-- Seed default templates for VSL
INSERT INTO public.task_templates (element_type, title, description, priority, order_index, is_default) VALUES
('vsl', 'Escribir guión de video', 'Crear script siguiendo estructura AIDA o PAS', 'high', 1, true),
('vsl', 'Grabar video', 'Filmar o crear presentación con narración', 'high', 2, true),
('vsl', 'Editar y post-producir', 'Editar video, agregar subtítulos y efectos', 'medium', 3, true),
('vsl', 'Configurar página de destino', 'Crear landing page optimizada para conversión', 'medium', 4, true),
('vsl', 'Integrar sistema de tracking', 'Configurar analytics y píxeles de seguimiento', 'low', 5, true);

-- Seed default templates for WhatsApp
INSERT INTO public.task_templates (element_type, title, description, priority, order_index, is_default) VALUES
('whatsapp', 'Configurar número de negocio', 'Registrar número en WhatsApp Business API', 'high', 1, true),
('whatsapp', 'Crear plantillas de mensajes', 'Diseñar templates aprobados para comunicación', 'medium', 2, true),
('whatsapp', 'Configurar automatizaciones', 'Programar respuestas automáticas y flujos', 'low', 3, true);

-- Seed default templates for Webinar
INSERT INTO public.task_templates (element_type, title, description, priority, order_index, is_default) VALUES
('webinar', 'Definir tema y contenido', 'Planificar agenda y puntos clave del webinar', 'high', 1, true),
('webinar', 'Crear presentación', 'Diseñar slides visuales y atractivos', 'high', 2, true),
('webinar', 'Configurar plataforma', 'Setup de Zoom, StreamYard u otra herramienta', 'medium', 3, true),
('webinar', 'Crear página de registro', 'Landing page para capturar inscritos', 'medium', 4, true),
('webinar', 'Configurar emails de recordatorio', 'Automatizar secuencia de emails pre-webinar', 'low', 5, true);

-- Seed default templates for Organic Social
INSERT INTO public.task_templates (element_type, title, description, priority, order_index, is_default) VALUES
('organic-social', 'Planificar calendario de contenido', 'Definir temas y frecuencia de publicación', 'high', 1, true),
('organic-social', 'Crear contenido visual', 'Diseñar imágenes, videos y carruseles', 'medium', 2, true),
('organic-social', 'Optimizar perfil', 'Actualizar bio, foto y enlaces', 'medium', 3, true),
('organic-social', 'Establecer estrategia de engagement', 'Definir plan para interactuar con audiencia', 'low', 4, true);