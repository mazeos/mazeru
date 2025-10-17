import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Package } from 'lucide-react';
import { ProductsManager } from './ProductsManager';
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
  ShoppingCart
} from 'lucide-react';

interface ElementConfig {
  type: 'traffic' | 'funnel';
  subtype: string;
  label: string;
  icon: any;
  color: string;
}

const trafficSources: ElementConfig[] = [
  { type: 'traffic', subtype: 'meta-ads', label: 'Meta Ads', icon: Megaphone, color: 'text-primary' },
  { type: 'traffic', subtype: 'google-ads', label: 'Google Ads', icon: Search, color: 'text-primary' },
  { type: 'traffic', subtype: 'affiliates', label: 'Afiliados', icon: Users, color: 'text-primary' },
  { type: 'traffic', subtype: 'referrals', label: 'Referidos', icon: UserPlus, color: 'text-primary' },
  { type: 'traffic', subtype: 'organic', label: 'Tráfico Orgánico', icon: TrendingUp, color: 'text-primary' },
  { type: 'traffic', subtype: 'word-of-mouth', label: 'Boca a Boca', icon: MessageSquare, color: 'text-primary' },
];

const funnelElements: ElementConfig[] = [
  { type: 'funnel', subtype: 'registration', label: 'Página de Registro', icon: FileText, color: 'text-secondary' },
  { type: 'funnel', subtype: 'vsl', label: 'Página de VSL', icon: Video, color: 'text-secondary' },
  { type: 'funnel', subtype: 'instagram-dm', label: 'DM Instagram', icon: Instagram, color: 'text-secondary' },
  { type: 'funnel', subtype: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: 'text-secondary' },
  { type: 'funnel', subtype: 'calendar', label: 'Página de Calendario', icon: Calendar, color: 'text-secondary' },
  { type: 'funnel', subtype: 'sale', label: 'Venta', icon: ShoppingCart, color: 'text-green-500' },
];

const DraggableElement = ({ config }: { config: ElementConfig }) => {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow', config.type);
    event.dataTransfer.setData('subtype', config.subtype);
    event.dataTransfer.setData('label', config.label);
    event.dataTransfer.effectAllowed = 'move';
  };

  const Icon = config.icon;

  return (
    <Card
      className="p-3 cursor-move hover:shadow-lg transition-shadow bg-card"
      draggable
      onDragStart={onDragStart}
    >
      <div className="flex items-center gap-2">
        <Icon className={`h-5 w-5 ${config.color}`} />
        <span className="text-sm font-medium">{config.label}</span>
      </div>
    </Card>
  );
};

interface SidebarProps {
  products: Product[];
  onProductsChange: (products: Product[]) => void;
}

export const Sidebar = ({ products, onProductsChange }: SidebarProps) => {
  const [productsManagerOpen, setProductsManagerOpen] = useState(false);

  return (
    <>
      <div className="w-80 bg-background border-r border-border p-4 overflow-y-auto">
        <div className="space-y-6">
          {/* Products Manager Button */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-primary">Configuración</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setProductsManagerOpen(true)}
              className="gap-2"
            >
              <Package className="h-4 w-4" />
              Productos
            </Button>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-3 text-primary">Fuentes de Tráfico</h2>
            <div className="space-y-2">
              {trafficSources.map((config) => (
                <DraggableElement key={config.subtype} config={config} />
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-3 text-secondary">Elementos del Embudo</h2>
            <div className="space-y-2">
              {funnelElements.map((config) => (
                <DraggableElement key={config.subtype} config={config} />
              ))}
            </div>
          </div>

          <Card className="p-4 bg-muted">
            <h3 className="font-medium mb-2">Instrucciones</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Arrastra elementos al tablero</li>
              <li>• Configura productos antes de agregar ventas</li>
              <li>• Conecta elementos arrastrando desde los bordes</li>
              <li>• Presiona "Simular" para calcular</li>
            </ul>
          </Card>
        </div>
      </div>

      <ProductsManager
        open={productsManagerOpen}
        onClose={() => setProductsManagerOpen(false)}
        products={products}
        onProductsChange={onProductsChange}
      />
    </>
  );
};
