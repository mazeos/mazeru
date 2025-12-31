import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { FunnelNodeData } from '@/types/flow';
import { Product } from '@/types/product';
import { formatNumber } from '@/lib/utils';
import { DollarSign, Users, CheckCircle2, ShoppingCart, Target, ArrowRight, ArrowDown, Banknote, Clock } from 'lucide-react';
import { useState, useMemo } from 'react';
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

interface SalesNodeProps extends NodeProps<FunnelNodeData> {
  data: FunnelNodeData & {
    products?: Product[];
  };
}

export const SalesNode = ({ data, id }: SalesNodeProps) => {
  const { setNodes } = useReactFlow();
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  const handleInputChange = (field: keyof FunnelNodeData, value: string) => {
    let numValue = parseFloat(value) || 0;
    
    if (field === 'conversionRate' || field === 'pifPercentage') {
      numValue = Math.min(Math.max(numValue, 0), 100);
    }
    
    if (field === 'installments') {
      numValue = Math.min(Math.max(Math.round(numValue), 1), 24);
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
  
  // Use installments from node data (configured in card)
  const installments = data.installments || 1;
  const showPifField = installments > 1;
  const pifPercentage = data.pifPercentage || 0;
  
  const { cashCollected, pendingInstallments } = useMemo(() => {
    if (!selectedProduct || sales === 0) {
      return { cashCollected: 0, pendingInstallments: 0 };
    }
    
    if (installments === 1) {
      return { cashCollected: revenue, pendingInstallments: 0 };
    }
    
    const pifSales = sales * (pifPercentage / 100);
    const installmentSales = sales - pifSales;
    const firstInstallment = selectedProduct.price / installments;
    
    const cash = (pifSales * selectedProduct.price) + (installmentSales * firstInstallment);
    const pending = revenue - cash;
    
    return { cashCollected: cash, pendingInstallments: pending };
  }, [selectedProduct, sales, revenue, installments, pifPercentage]);

  const isCloser = data.elementType === 'closer';
  const Icon = isCloser ? Target : ShoppingCart;

  return (
    <>
      <Card 
        className="w-[240px] bg-card rounded-xl shadow-md border-l-4 border-l-sale hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
        onDoubleClick={handleDoubleClick}
      >
        <NodeNameEditor
          customName={data.customName}
          onSave={handleCustomNameSave}
          isEditing={isEditingName}
          onEditingChange={setIsEditingName}
        />
        
        {/* Header */}
        <div className="px-3 py-2.5 flex items-center gap-2 border-b border-border">
          <Icon className="h-5 w-5 text-sale shrink-0" />
          <span className="text-sm font-semibold truncate flex-1">
            {data.customName || data.label}
          </span>
          <NodeTaskBadge 
            nodeId={id} 
            simulationId={data.simulationId || ''} 
            onClick={() => setShowTaskDialog(true)} 
          />
        </div>

        {/* Metrics */}
        <div className="px-3 py-2 flex flex-wrap gap-1.5 bg-muted/30">
          <Badge variant="metric-success" className="gap-1 text-[10px]">
            <DollarSign className="h-3 w-3" />
            ${formatNumber(revenue, 2)}
          </Badge>
          {showPifField && (
            <>
              <Badge variant="outline" className="gap-1 text-[10px] border-green-500 text-green-600">
                <Banknote className="h-3 w-3" />
                ${formatNumber(cashCollected, 2)}
              </Badge>
              <Badge variant="outline" className="gap-1 text-[10px] border-amber-500 text-amber-600">
                <Clock className="h-3 w-3" />
                ${formatNumber(pendingInstallments, 2)}
              </Badge>
            </>
          )}
          <Badge variant="metric-success" className="gap-1 text-[10px]">
            <CheckCircle2 className="h-3 w-3" />
            {formatNumber(sales)}
          </Badge>
          <Badge variant="metric-primary" className="gap-1 text-[10px]">
            <Users className="h-3 w-3" />
            {formatNumber(data.leadsIn || 0)}
          </Badge>
        </div>

        {/* Input area */}
        <div className="p-3 space-y-2">
          <div>
            <span className="text-[10px] text-muted-foreground block mb-1">Producto</span>
            <Select value={data.productId} onValueChange={handleProductChange}>
              <SelectTrigger className="h-8 text-xs" onDoubleClick={(e) => e.stopPropagation()}>
                <SelectValue placeholder="Seleccionar..." />
              </SelectTrigger>
              <SelectContent>
                {data.products?.map((product) => (
                  <SelectItem key={product.id} value={product.id} className="text-xs">
                    {product.name} - ${formatNumber(product.price, 2)}
                    {product.installments && product.installments > 1 && ` (${product.installments} cuotas)`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <span className="text-[10px] text-muted-foreground block mb-1">Tasa de Conversión</span>
            <div className="relative">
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
                className="h-8 text-sm text-center font-medium pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">%</span>
            </div>
          </div>

          <div>
            <span className="text-[10px] text-muted-foreground block mb-1">Cuotas</span>
            <Input
              type="number"
              step="1"
              min="1"
              max="24"
              placeholder="1"
              value={installments}
              onChange={(e) => handleInputChange('installments', e.target.value)}
              onDoubleClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              className="h-8 text-sm text-center font-medium"
            />
          </div>

          {showPifField && (
            <div>
              <span className="text-[10px] text-muted-foreground block mb-1">Pay in Full (PIF)</span>
              <div className="relative">
                <Input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={pifPercentage}
                  onChange={(e) => handleInputChange('pifPercentage', e.target.value)}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8 text-sm text-center font-medium pr-8"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">%</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer with conversion indicators */}
        <div className="bg-muted/50 px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <ArrowRight className="h-3 w-3 text-sale" />
            <span className="text-xs font-bold text-sale">{convertedPercentage}%</span>
          </div>
          <div className="flex items-center gap-1">
            <ArrowDown className="h-3 w-3 text-destructive" />
            <span className="text-xs font-bold text-destructive">{notConvertedPercentage}%</span>
          </div>
        </div>

        {/* Handles */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="target" 
                position={Position.Left}
                id="main-flow"
                className="!bg-primary !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all" 
              />
            </TooltipTrigger>
            <TooltipContent side="left">
              <p className="text-xs">Flujo principal</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="target" 
                position={Position.Top}
                id="follow-up"
                className="!bg-accent !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all" 
                style={{ left: '50%' }}
              />
            </TooltipTrigger>
            <TooltipContent side="top">
              <p className="text-xs font-medium">Seguimiento</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="source" 
                position={Position.Right} 
                id="converted"
                className="!bg-sale !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all cursor-pointer"
                style={{ top: '50%' }}
              />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p className="text-xs font-medium">Convertidos</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="source" 
                position={Position.Bottom} 
                id="not-converted"
                className="!bg-destructive !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all cursor-pointer"
                style={{ left: '50%' }}
              />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs font-medium">No convertidos</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Card>

      <TaskTemplateDialog
        elementType={data.elementType || 'sales'}
        simulationId={data.simulationId || ''}
        nodeId={id}
        open={showTaskDialog}
        onOpenChange={setShowTaskDialog}
      />
    </>
  );
};