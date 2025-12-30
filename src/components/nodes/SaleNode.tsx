import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { FunnelNodeData } from '@/types/flow';
import { Product } from '@/types/product';
import { formatNumber } from '@/lib/utils';
import { DollarSign, Users, CheckCircle2, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { TaskTemplateDialog } from '../tasks/TaskTemplateDialog';
import { NodeTaskBadge } from '../tasks/NodeTaskBadge';
import { NodeNameEditor } from './NodeNameEditor';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface SaleNodeProps extends NodeProps<FunnelNodeData> {
  data: FunnelNodeData & {
    products?: Product[];
  };
}

export const SaleNode = ({ data, id }: SaleNodeProps) => {
  const { setNodes } = useReactFlow();
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  const handleInputChange = (field: keyof FunnelNodeData, value: string) => {
    let numValue = parseFloat(value) || 0;
    
    // Validar que la tasa de conversión no sea mayor a 100%
    if (field === 'conversionRate') {
      numValue = Math.min(Math.max(numValue, 0), 100);
    }
    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              [field]: numValue,
            },
          };
        }
        return node;
      })
    );
  };

  const handleProductChange = (productId: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              productId: productId,
            },
          };
        }
        return node;
      })
    );
  };

  const handleCustomNameSave = (name: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              customName: name || undefined,
            },
          };
        }
        return node;
      })
    );
  };

  const handleDoubleClick = () => {
    setIsEditingName(true);
  };

  const convertedPercentage = data.conversionRate || 0;
  const notConvertedPercentage = 100 - convertedPercentage;
  
  const selectedProduct = data.products?.find(p => p.id === data.productId);
  const sales = data.leadsOut || 0;
  const revenue = selectedProduct ? sales * selectedProduct.price : 0;

  return (
    <>
      <Card 
        className="min-w-[280px] bg-card shadow-xl border-2 border-green-500 relative cursor-pointer"
        onDoubleClick={handleDoubleClick}
      >
        <NodeNameEditor
          customName={data.customName}
          onSave={handleCustomNameSave}
          isEditing={isEditingName}
          onEditingChange={setIsEditingName}
        />
        <NodeTaskBadge 
          nodeId={id} 
          simulationId={data.simulationId || ''} 
          onClick={() => setShowTaskDialog(true)} 
        />
      {/* Top metrics */}
      <div className="absolute -top-20 right-0 flex flex-col gap-1">
        <div className="bg-card border border-border rounded px-3 py-1 flex items-center gap-2 shadow-md">
          <DollarSign className="h-4 w-4 text-green-500" />
          <span className="font-bold text-xl">${formatNumber(revenue, 2)}</span>
        </div>
        <div className="bg-card border border-border rounded px-3 py-1 flex items-center gap-2 shadow-md">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span className="font-bold text-xl">{formatNumber(sales)}</span>
        </div>
        <div className="bg-card border border-border rounded px-3 py-1 flex items-center gap-2 shadow-md">
          <Users className="h-4 w-4 text-primary" />
          <span className="font-bold text-xl">{formatNumber(data.leadsIn || 0)}</span>
        </div>
      </div>

      {/* Main content */}
      <div className="p-6 flex flex-col items-center justify-center min-h-[200px]">
        <div className="mb-4">
          <ShoppingCart className="h-20 w-20 text-green-500" />
        </div>

        <div className="w-full space-y-3">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Producto</Label>
            <Select value={data.productId} onValueChange={handleProductChange}>
              <SelectTrigger className="h-9" onDoubleClick={(e) => e.stopPropagation()}>
                <SelectValue placeholder="Seleccionar producto" />
              </SelectTrigger>
              <SelectContent>
                {data.products?.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} - ${formatNumber(product.price, 2)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Tasa de Conversión (%)</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="100"
              placeholder="0"
              value={data.conversionRate || 0}
              onChange={(e) => handleInputChange('conversionRate', e.target.value)}
              onDoubleClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              className="h-9 text-sm text-center font-semibold"
            />
          </div>
        </div>
      </div>

      {/* Bottom label */}
      <div className="bg-green-500 text-white p-3 rounded-b-lg">
        <h3 className="font-bold text-sm text-center uppercase tracking-wide">Venta</h3>
      </div>

      {/* Handles and conversion badges */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Handle 
              type="target" 
              position={Position.Left} 
              className="!bg-primary !w-4 !h-4 hover:!w-5 hover:!h-5 transition-all" 
            />
          </TooltipTrigger>
          <TooltipContent side="left">
            <p className="text-sm">Conecta desde un elemento anterior</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      
      {/* Converted handle with badge - Right side */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Handle 
              type="source" 
              position={Position.Right} 
              id="converted"
              className="!bg-green-500 !w-4 !h-4 hover:!w-5 hover:!h-5 transition-all cursor-pointer"
              style={{ top: '50%' }}
            />
          </TooltipTrigger>
          <TooltipContent side="right">
            <p className="text-sm font-medium">Convertidos</p>
            <p className="text-xs text-muted-foreground">Arrastra para conectar</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="absolute -right-16 top-[47%] flex items-center gap-1">
        <div className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm">
          Y
        </div>
        <span className="font-bold text-sm">{convertedPercentage}%</span>
      </div>

      {/* Not converted handle with badge - Bottom */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Handle 
              type="source" 
              position={Position.Bottom} 
              id="not-converted"
              className="!bg-red-500 !w-4 !h-4 hover:!w-5 hover:!h-5 transition-all cursor-pointer"
              style={{ left: '50%' }}
            />
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p className="text-sm font-medium">No convertidos</p>
            <p className="text-xs text-muted-foreground">Arrastra para conectar</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1">
        <div className="bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm">
          N
        </div>
        <span className="font-bold text-sm">{notConvertedPercentage}%</span>
      </div>
      </Card>

      <TaskTemplateDialog
        elementType={data.elementType || 'sale'}
        simulationId={data.simulationId || ''}
        nodeId={id}
        open={showTaskDialog}
        onOpenChange={setShowTaskDialog}
      />
    </>
  );
};
