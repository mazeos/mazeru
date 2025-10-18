import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Goal } from '@/types/goal';
import { Product } from '@/types/product';
import { Card } from './ui/card';
import { TrendingUp, DollarSign, Users, Calendar } from 'lucide-react';

interface GoalDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (goal: Goal) => void;
  goal?: Goal;
  products: Product[];
}

export const GoalDialog = ({ open, onClose, onSave, goal, products }: GoalDialogProps) => {
  const [formData, setFormData] = useState<Partial<Goal>>(
    goal || {
      name: '',
      product_id: '',
      targetAcquisitionCost: 0,
      targetServiceCost: 0,
      projectionMonths: 12,
      targetClients: 0,
    }
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (formData.product_id) {
      const product = products.find(p => p.id === formData.product_id);
      setSelectedProduct(product || null);
    }
  }, [formData.product_id, products]);

  // Calculate metrics
  const calculateMetrics = () => {
    if (!selectedProduct || !formData.targetClients || !formData.projectionMonths) {
      return {
        ltv: 0,
        cac: formData.targetAcquisitionCost || 0,
        ratio: 0,
        monthlyRevenue: 0,
        totalRevenue: 0,
        totalCost: 0,
        netProfit: 0,
      };
    }

    const monthlyRevenue = selectedProduct.priceType === 'subscription'
      ? selectedProduct.price
      : 0;
    
    const oneTimeRevenue = selectedProduct.priceType === 'one-time'
      ? selectedProduct.price
      : 0;

    const ltv = selectedProduct.priceType === 'subscription'
      ? selectedProduct.price * (formData.projectionMonths || 12)
      : selectedProduct.price;

    const totalRevenue = (formData.targetClients || 0) * ltv;
    const totalAcquisitionCost = (formData.targetClients || 0) * (formData.targetAcquisitionCost || 0);
    const totalServiceCost = (formData.targetClients || 0) * (formData.targetServiceCost || 0) * (formData.projectionMonths || 12);
    const totalCost = totalAcquisitionCost + totalServiceCost;
    const netProfit = totalRevenue - totalCost;

    const cac = formData.targetAcquisitionCost || 0;
    const ratio = ltv > 0 ? cac / ltv : 0;

    return {
      ltv,
      cac,
      ratio,
      monthlyRevenue,
      totalRevenue,
      totalCost,
      netProfit,
    };
  };

  const metrics = calculateMetrics();

  const handleSave = () => {
    if (!formData.name || !formData.product_id) return;

    const goalData: Goal = {
      id: goal?.id || `goal-${Date.now()}`,
      client_id: goal?.client_id || '',
      product_id: formData.product_id,
      name: formData.name,
      targetAcquisitionCost: formData.targetAcquisitionCost || 0,
      targetServiceCost: formData.targetServiceCost || 0,
      projectionMonths: formData.projectionMonths || 12,
      targetClients: formData.targetClients || 0,
      calculatedLtv: metrics.ltv,
      calculatedCac: metrics.cac,
      cacLtvRatio: metrics.ratio,
    };

    onSave(goalData);
    onClose();
  };

  const getRatioColor = (ratio: number) => {
    if (ratio === 0) return 'text-muted-foreground';
    if (ratio <= 0.33) return 'text-green-500';
    if (ratio <= 0.5) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getRatioLabel = (ratio: number) => {
    if (ratio === 0) return 'No calculado';
    if (ratio <= 0.33) return 'Excelente';
    if (ratio <= 0.5) return 'Bueno';
    return 'Necesita mejorar';
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {goal ? 'Editar Meta' : 'Agregar Meta'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la Meta*</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Meta Q1 2025"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product">Producto*</Label>
              <Select
                value={formData.product_id}
                onValueChange={(value) => setFormData({ ...formData, product_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar producto" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} - ${product.price.toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Targets */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetClients">
                <Users className="h-4 w-4 inline mr-2" />
                Clientes Objetivo
              </Label>
              <Input
                id="targetClients"
                type="number"
                value={formData.targetClients || ''}
                onChange={(e) => setFormData({ ...formData, targetClients: e.target.value === '' ? 0 : parseInt(e.target.value) })}
                placeholder="100"
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="projectionMonths">
                <Calendar className="h-4 w-4 inline mr-2" />
                Meses de Proyección
              </Label>
              <Input
                id="projectionMonths"
                type="number"
                value={formData.projectionMonths || ''}
                onChange={(e) => setFormData({ ...formData, projectionMonths: e.target.value === '' ? 12 : parseInt(e.target.value) })}
                placeholder="12"
                min="1"
              />
            </div>
          </div>

          {/* Costs */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetAcquisitionCost">
                <DollarSign className="h-4 w-4 inline mr-2" />
                CAC Objetivo ($)
              </Label>
              <Input
                id="targetAcquisitionCost"
                type="number"
                step="0.01"
                value={formData.targetAcquisitionCost || ''}
                onChange={(e) => setFormData({ ...formData, targetAcquisitionCost: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
                placeholder="50"
                min="0"
              />
              <p className="text-xs text-muted-foreground">
                Costo por adquisición de cliente deseado
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetServiceCost">
                <DollarSign className="h-4 w-4 inline mr-2" />
                Costo Servicio Mensual ($)
              </Label>
              <Input
                id="targetServiceCost"
                type="number"
                step="0.01"
                value={formData.targetServiceCost || ''}
                onChange={(e) => setFormData({ ...formData, targetServiceCost: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
                placeholder="20"
                min="0"
              />
              <p className="text-xs text-muted-foreground">
                Costo mensual de entrega del servicio por cliente
              </p>
            </div>
          </div>

          {/* Metrics Preview */}
          {selectedProduct && formData.targetClients && formData.projectionMonths && (
            <Card className="p-4 bg-muted/50">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Proyección de Resultados
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Lifetime Value (LTV)</p>
                  <p className="text-2xl font-bold text-primary">
                    ${metrics.ltv.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">CAC Objetivo</p>
                  <p className="text-2xl font-bold">
                    ${metrics.cac.toLocaleString()}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Ratio CAC/LTV</p>
                  <div className="flex items-center gap-3">
                    <p className={`text-3xl font-bold ${getRatioColor(metrics.ratio)}`}>
                      {(metrics.ratio * 100).toFixed(1)}%
                    </p>
                    <span className={`text-sm ${getRatioColor(metrics.ratio)}`}>
                      {getRatioLabel(metrics.ratio)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Ideal: {'<'}33% | Aceptable: {'<'}50%
                  </p>
                </div>

                <div className="col-span-2 pt-4 border-t border-border">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ingresos Totales:</span>
                      <span className="font-semibold">${metrics.totalRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Costos Totales:</span>
                      <span className="font-semibold">${metrics.totalCost.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border">
                      <span className="font-semibold">Ganancia Neta Proyectada:</span>
                      <span className={`font-bold text-lg ${metrics.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        ${metrics.netProfit.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={!formData.name || !formData.product_id}
          >
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
