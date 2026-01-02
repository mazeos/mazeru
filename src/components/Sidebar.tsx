import { useState } from 'react';
import { Card } from './ui/card';
import { ChevronDown } from 'lucide-react';
import { Product } from '@/types/product';
import { 
  Megaphone, 
  Search, 
  Users, 
  UserPlus, 
  TrendingUp, 
  MessageSquare,
  FileText,
  Video,
  Instagram,
  MessageCircle,
  Calendar,
  ShoppingCart,
  UserCheck,
  Mail,
  Send,
  PlayCircle,
  ClipboardList,
  Phone,
  Target,
  DollarSign,
  Film,
  ImageIcon,
  PlaySquare,
  Youtube,
  Repeat,
  HelpCircle,
  GitBranch,
  Split,
  Filter
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ElementConfig {
  type: 'traffic' | 'funnel' | 'conditional';
  subtype: string;
  label: string;
  icon: any;
  color: string;
}

const paidTrafficSources: ElementConfig[] = [
  { type: 'traffic', subtype: 'meta-ads', label: 'Meta Ads', icon: Megaphone, color: 'text-red-500' },
  { type: 'traffic', subtype: 'google-ads', label: 'Google Ads', icon: Search, color: 'text-red-500' },
];

const organicTrafficSources: ElementConfig[] = [
  { type: 'traffic', subtype: 'organic', label: 'Orgánico', icon: TrendingUp, color: 'text-green-500' },
  { type: 'traffic', subtype: 'ig-reel', label: 'IG Reel', icon: Film, color: 'text-green-500' },
  { type: 'traffic', subtype: 'ig-story', label: 'IG Story', icon: Instagram, color: 'text-green-500' },
  { type: 'traffic', subtype: 'ig-carousel', label: 'IG Carrusel', icon: ImageIcon, color: 'text-green-500' },
  { type: 'traffic', subtype: 'tiktok', label: 'TikTok', icon: PlaySquare, color: 'text-green-500' },
  { type: 'traffic', subtype: 'youtube', label: 'YouTube', icon: Youtube, color: 'text-green-500' },
  { type: 'traffic', subtype: 'youtube-short', label: 'YouTube Short', icon: PlaySquare, color: 'text-green-500' },
];

const networkingTrafficSources: ElementConfig[] = [
  { type: 'traffic', subtype: 'word-of-mouth', label: 'Boca a Boca', icon: MessageSquare, color: 'text-blue-500' },
  { type: 'traffic', subtype: 'referrals', label: 'Referidos', icon: UserPlus, color: 'text-blue-500' },
  { type: 'traffic', subtype: 'affiliates', label: 'Afiliados', icon: Users, color: 'text-blue-500' },
];

const coldOutreachSources: ElementConfig[] = [
  { type: 'traffic', subtype: 'cold-calls', label: 'Llamadas en Frío', icon: Phone, color: 'text-cyan-500' },
  { type: 'traffic', subtype: 'cold-ig-dm', label: 'IG DM en Frío', icon: Instagram, color: 'text-cyan-500' },
  { type: 'traffic', subtype: 'cold-email', label: 'Email en Frío', icon: Mail, color: 'text-cyan-500' },
];

const marketingElements: ElementConfig[] = [
  { type: 'funnel', subtype: 'ig-profile', label: 'Perfil de Instagram', icon: Instagram, color: 'text-secondary' },
  { type: 'funnel', subtype: 'registration', label: 'Página de Registro', icon: FileText, color: 'text-secondary' },
  { type: 'funnel', subtype: 'vsl', label: 'Página de VSL', icon: Video, color: 'text-secondary' },
  { type: 'funnel', subtype: 'instagram-dm', label: 'DM Instagram', icon: Instagram, color: 'text-secondary' },
  { type: 'funnel', subtype: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: 'text-secondary' },
  { type: 'funnel', subtype: 'calendar', label: 'Página de Calendario', icon: Calendar, color: 'text-secondary' },
  { type: 'funnel', subtype: 'show-up-rate', label: 'Show Up Rate', icon: UserCheck, color: 'text-secondary' },
  { type: 'funnel', subtype: 'whatsapp-opener', label: 'Mensaje Apertura WhatsApp', icon: Send, color: 'text-secondary' },
  { type: 'funnel', subtype: 'instagram-opener', label: 'Mensaje Apertura Instagram', icon: Mail, color: 'text-secondary' },
  { type: 'funnel', subtype: 'vsl-calendar', label: 'VSL + Calendario', icon: PlayCircle, color: 'text-secondary' },
  { type: 'funnel', subtype: 'form', label: 'Formulario', icon: ClipboardList, color: 'text-secondary' },
];

const salesElements: ElementConfig[] = [
  { type: 'funnel', subtype: 'setter-whatsapp', label: 'Setter WhatsApp', icon: Phone, color: 'text-green-500' },
  { type: 'funnel', subtype: 'setter-ig', label: 'Setter IG', icon: Target, color: 'text-green-500' },
  { type: 'funnel', subtype: 'closer', label: 'Closer', icon: DollarSign, color: 'text-green-500' },
  { type: 'funnel', subtype: 'checkout', label: 'Checkout', icon: ShoppingCart, color: 'text-green-500' },
];

const conditionalElements: ElementConfig[] = [
  { type: 'conditional', subtype: 'question', label: 'Pregunta/Decisión', icon: HelpCircle, color: 'text-amber-500' },
  { type: 'conditional', subtype: 'decision', label: 'Bifurcación', icon: GitBranch, color: 'text-amber-500' },
  { type: 'conditional', subtype: 'ab-test', label: 'Test A/B', icon: Split, color: 'text-amber-500' },
  { type: 'conditional', subtype: 'segment', label: 'Segmentación', icon: Filter, color: 'text-amber-500' },
];

const DraggableElement = ({ config, collapsed }: { config: ElementConfig; collapsed: boolean }) => {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow', config.type);
    event.dataTransfer.setData('subtype', config.subtype);
    event.dataTransfer.setData('label', config.label);
    event.dataTransfer.effectAllowed = 'move';
  };

  const Icon = config.icon;
  const borderColor = config.type === 'traffic' 
    ? 'border-l-2 border-l-purple-400' 
    : config.type === 'conditional'
      ? 'border-l-2 border-l-amber-400'
      : 'border-l-2 border-l-orange-400';

  const element = (
    <Card
      className={`p-2 cursor-move hover:shadow-md transition-all bg-card hover:bg-accent/50 ${borderColor}`}
      draggable
      onDragStart={onDragStart}
    >
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2'}`}>
        <Icon className={`h-4 w-4 ${config.color}`} />
        {!collapsed && <span className="text-xs font-medium">{config.label}</span>}
      </div>
    </Card>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {element}
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>{config.label}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return element;
};

interface SidebarProps {
  products: Product[];
  collapsed: boolean;
}

export const Sidebar = ({ products, collapsed }: SidebarProps) => {
  const [openSections, setOpenSections] = useState({
    paidTraffic: true,
    organicTraffic: true,
    networking: true,
    coldOutreach: true,
    marketing: true,
    sales: true,
    conditionals: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className={`${collapsed ? 'w-16' : 'w-64'} bg-background border-r border-border overflow-y-auto transition-all duration-300`}>
      <div className={`${collapsed ? 'p-1' : 'p-3'} space-y-3 transition-all duration-300`}>
        
        {/* TRAFFIC SOURCES SECTION */}
        {!collapsed && (
          <div className="bg-muted/30 border-l-4 border-purple-500 rounded-r-md p-2 mb-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-purple-500" />
              <h2 className="font-bold text-sm text-foreground">FUENTES DE TRÁFICO</h2>
            </div>
          </div>
        )}

        {/* Paid Traffic Section */}
        <div className="bg-card rounded-lg border border-border">
          {!collapsed && (
            <button
              onClick={() => toggleSection('paidTraffic')}
              className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
            >
              <span className="font-semibold text-sm">Tráfico Pago</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.paidTraffic ? '' : '-rotate-90'}`} />
            </button>
          )}
          
          {(collapsed || openSections.paidTraffic) && (
            <div className={`${collapsed ? 'p-1' : 'p-2 border-t border-border'} space-y-1`}>
              {paidTrafficSources.map((config) => (
                <DraggableElement key={config.subtype} config={config} collapsed={collapsed} />
              ))}
            </div>
          )}
        </div>

        {/* Organic Traffic Section */}
        <div className="bg-card rounded-lg border border-border">
          {!collapsed && (
            <button
              onClick={() => toggleSection('organicTraffic')}
              className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
            >
              <span className="font-semibold text-sm">Tráfico Orgánico</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.organicTraffic ? '' : '-rotate-90'}`} />
            </button>
          )}
          
          {(collapsed || openSections.organicTraffic) && (
            <div className={`${collapsed ? 'p-1' : 'p-2 border-t border-border'} space-y-1`}>
              {organicTrafficSources.map((config) => (
                <DraggableElement key={config.subtype} config={config} collapsed={collapsed} />
              ))}
            </div>
          )}
        </div>

        {/* Networking/Events Section */}
        <div className="bg-card rounded-lg border border-border">
          {!collapsed && (
            <button
              onClick={() => toggleSection('networking')}
              className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
            >
              <span className="font-semibold text-sm">Eventos/Networking</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.networking ? '' : '-rotate-90'}`} />
            </button>
          )}
          
          {(collapsed || openSections.networking) && (
            <div className={`${collapsed ? 'p-1' : 'p-2 border-t border-border'} space-y-1`}>
              {networkingTrafficSources.map((config) => (
                <DraggableElement key={config.subtype} config={config} collapsed={collapsed} />
              ))}
            </div>
          )}
        </div>

        {/* Cold Outreach Section */}
        <div className="bg-card rounded-lg border border-border mb-8">
          {!collapsed && (
            <button
              onClick={() => toggleSection('coldOutreach')}
              className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
            >
              <span className="font-semibold text-sm">Prospección en Frío</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.coldOutreach ? '' : '-rotate-90'}`} />
            </button>
          )}
          
          {(collapsed || openSections.coldOutreach) && (
            <div className={`${collapsed ? 'p-1' : 'p-2 border-t border-border'} space-y-1`}>
              {coldOutreachSources.map((config) => (
                <DraggableElement key={config.subtype} config={config} collapsed={collapsed} />
              ))}
            </div>
          )}
        </div>

        {/* CONVERSION ELEMENTS SECTION */}
        {!collapsed && (
          <div className="bg-accent/20 border-l-4 border-orange-500 rounded-r-md p-2 mb-4">
            <div className="flex items-center gap-2">
              <Repeat className="h-4 w-4 text-orange-500" />
              <h2 className="font-bold text-sm text-foreground">ELEMENTOS DE CONVERSIÓN</h2>
            </div>
          </div>
        )}

        {/* Marketing Elements Section */}
        <div className="bg-card rounded-lg border border-border">
          {!collapsed && (
            <button
              onClick={() => toggleSection('marketing')}
              className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
            >
              <span className="font-semibold text-sm">Elementos de Marketing</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.marketing ? '' : '-rotate-90'}`} />
            </button>
          )}
          
          {(collapsed || openSections.marketing) && (
            <div className={`${collapsed ? 'p-1' : 'p-2 border-t border-border'} space-y-1`}>
              {marketingElements.map((config) => (
                <DraggableElement key={config.subtype} config={config} collapsed={collapsed} />
              ))}
            </div>
          )}
        </div>

        {/* Sales Elements Section */}
        <div className="bg-card rounded-lg border border-border">
          {!collapsed && (
            <button
              onClick={() => toggleSection('sales')}
              className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
            >
              <span className="font-semibold text-sm">Elementos de Venta</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.sales ? '' : '-rotate-90'}`} />
            </button>
          )}
          
          {(collapsed || openSections.sales) && (
            <div className={`${collapsed ? 'p-1' : 'p-2 border-t border-border'} space-y-1`}>
              {salesElements.map((config) => (
                <DraggableElement key={config.subtype} config={config} collapsed={collapsed} />
              ))}
            </div>
          )}
        </div>

        {/* CONDITIONALS SECTION */}
        {!collapsed && (
          <div className="bg-amber-500/10 border-l-4 border-amber-500 rounded-r-md p-2 mb-4 mt-8">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-amber-500" />
              <h2 className="font-bold text-sm text-foreground">CONDICIONALES</h2>
            </div>
          </div>
        )}

        {/* Conditional Elements Section */}
        <div className="bg-card rounded-lg border border-border">
          {!collapsed && (
            <button
              onClick={() => toggleSection('conditionals')}
              className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
            >
              <span className="font-semibold text-sm">Elementos Condicionales</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.conditionals ? '' : '-rotate-90'}`} />
            </button>
          )}
          
          {(collapsed || openSections.conditionals) && (
            <div className={`${collapsed ? 'p-1' : 'p-2 border-t border-border'} space-y-1`}>
              {conditionalElements.map((config) => (
                <DraggableElement key={config.subtype} config={config} collapsed={collapsed} />
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        {!collapsed && (
          <Card className="p-3 bg-muted/50">
            <h3 className="font-medium text-xs mb-2">Instrucciones</h3>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Arrastra elementos al canvas</li>
              <li>• Configura tasas de conversión</li>
              <li>• Conecta elementos</li>
              <li>• Simula el flujo</li>
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
};
