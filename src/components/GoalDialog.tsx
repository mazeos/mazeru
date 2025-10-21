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
      upsell_product_id: null,
      upsell_conversion_rate: 0,
      targetAcquisitionCost: 0,
      targetServiceCost: 0,
      projectionMonths: 12, // Keep internally but don't show in UI
      targetClients: 0,
    }
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedUpsellProduct, setSelectedUpsellProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (formData.product_id) {
      const product = products.find(p => p.id === formData.product_id);
      setSelectedProduct(product || null);
    }
  }, [formData.product_id, products]);

  useEffect(() => {
    if (formData.upsell_product_id) {
      const product = products.find(p => p.id === formData.upsell_product_id);
      setSelectedUpsellProduct(product || null);
    } else {
      setSelectedUpsellProduct(null);
    }
  }, [formData.upsell_product_id, products]);

  // Calculate metrics
  const calculateMetrics = () => {
    if (!selectedProduct || !formData.targetClients) {
      return {
        ltv: 0,
        ltvWithUpsell: 0,
        upsellRevenue: 0,
        cac: formData.targetAcquisitionCost || 0,
        ratio: 0,
        monthlyRevenue: 0,
        totalRevenue: 0,
        totalCost: 0,
        netProfit: 0,
      };
    }

    // LTV calculation for main product
    // For subscriptions: Apply churn rate month-by-month over 12 months (annual projection)
    // For one-time: just the price
    const projectionMonths = 12; // Fixed to 12 months for LTV calculation
    let baseLtv = 0;
    
    if (selectedProduct.priceType === 'subscription') {
      // Calculate LTV with monthly churn applied
      const monthlyChurnRate = (selectedProduct.churnRate || 0) / 100; // Convert percentage to decimal
      let retainedCustomers = 1; // Start with 1 customer
      let totalRevenue = 0;
      
      for (let month = 1; month <= projectionMonths; month++) {
        totalRevenue += selectedProduct.price * retainedCustomers;
        retainedCustomers *= (1 - monthlyChurnRate); // Apply churn
      }
      
      baseLtv = totalRevenue;
    } else {
      baseLtv = selectedProduct.price;
    }

    // Upsell LTV calculation
    let upsellLtv = 0;
    let upsellRevenue = 0;
    if (selectedUpsellProduct && formData.upsell_conversion_rate) {
      const conversionRate = (formData.upsell_conversion_rate || 0) / 100; // Convert percentage to decimal
      let upsellProductLtv = 0;
      
      if (selectedUpsellProduct.priceType === 'subscription') {
        // Apply churn to upsell product as well
        const monthlyChurnRate = (selectedUpsellProduct.churnRate || 0) / 100;
        let retainedCustomers = 1;
        let totalRevenue = 0;
        
        for (let month = 1; month <= projectionMonths; month++) {
          totalRevenue += selectedUpsellProduct.price * retainedCustomers;
          retainedCustomers *= (1 - monthlyChurnRate);
        }
        
        upsellProductLtv = totalRevenue;
      } else {
        upsellProductLtv = selectedUpsellProduct.price;
      }
      
      // Upsell LTV per client = upsell product LTV × conversion rate
      upsellLtv = upsellProductLtv * conversionRate;
      
      // Total upsell revenue = upsell LTV per client × number of clients
      upsellRevenue = upsellLtv * (formData.targetClients || 0);
    }

    // Total LTV per client = base LTV + upsell LTV
    const totalLtvPerClient = baseLtv + upsellLtv;

    // Total revenue = total LTV per client × number of clients
    const totalRevenue = totalLtvPerClient * (formData.targetClients || 0);
    
    // Total acquisition cost = CAC × number of clients
    const totalAcquisitionCost = (formData.targetClients || 0) * (formData.targetAcquisitionCost || 0);
    
    // Total service cost = monthly service cost × clients × 12 months
    const totalServiceCost = (formData.targetClients || 0) * (formData.targetServiceCost || 0) * projectionMonths;
    
    // Total costs
    const totalCost = totalAcquisitionCost + totalServiceCost;
    
    // Net profit
    const netProfit = totalRevenue - totalCost;

    // CAC is the target acquisition cost per client
    const cac = formData.targetAcquisitionCost || 0;
    
    // CAC/LTV ratio (lower is better) - use total LTV including upsell
    const ratio = totalLtvPerClient > 0 ? cac / totalLtvPerClient : 0;

    return {
      ltv: baseLtv,
      ltvWithUpsell: totalLtvPerClient,
      upsellRevenue,
      cac,
      ratio,
      monthlyRevenue: selectedProduct.priceType === 'subscription' ? selectedProduct.price : 0,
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
      upsell_product_id: formData.upsell_product_id || null,
      upsell_conversion_rate: formData.upsell_conversion_rate || 0,
      name: formData.name,
      targetAcquisitionCost: formData.targetAcquisitionCost || 0,
      targetServiceCost: formData.targetServiceCost || 0,
      projectionMonths: formData.projectionMonths || 12,
      targetClients: formData.targetClients || 0,
      calculatedLtv: metrics.ltvWithUpsell, // Use LTV with upsell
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
                      {product.name} - ${product.price.toLocaleString()}{product.priceType === 'subscription' ? '/mes' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="upsellProduct">Producto Upsell (Opcional)</Label>
              <Select
                value={formData.upsell_product_id || 'none'}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  upsell_product_id: value === 'none' ? null : value,
                  upsell_conversion_rate: value === 'none' ? 0 : formData.upsell_conversion_rate
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar producto upsell" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin upsell</SelectItem>
                  {products
                    .filter(p => p.id !== formData.product_id)
                    .map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} - ${product.price.toLocaleString()}{product.priceType === 'subscription' ? '/mes' : ''}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {formData.upsell_product_id && (
              <div className="space-y-2">
                <Label htmlFor="upsellConversionRate">
                  Tasa de Conversión Upsell (%)
                </Label>
                <Input
                  id="upsellConversionRate"
                  type="number"
                  step="0.1"
                  value={formData.upsell_conversion_rate === 0 ? '' : formData.upsell_conversion_rate}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    upsell_conversion_rate: e.target.value === '' ? 0 : parseFloat(e.target.value) 
                  })}
                  placeholder="20"
                  min="0"
                  max="100"
                />
                <p className="text-xs text-muted-foreground">
                  Porcentaje de clientes que comprarán el upsell
                </p>
              </div>
            )}
          </div>

          {/* Targets */}
          <div className="space-y-2">
            <Label htmlFor="targetClients">
              <Users className="h-4 w-4 inline mr-2" />
              Clientes Objetivo
            </Label>
            <Input
              id="targetClients"
              type="number"
              value={formData.targetClients === 0 ? '' : formData.targetClients}
              onChange={(e) => setFormData({ ...formData, targetClients: e.target.value === '' ? 0 : parseInt(e.target.value) })}
              placeholder="100"
              min="0"
            />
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
                value={formData.targetAcquisitionCost === 0 ? '' : formData.targetAcquisitionCost}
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
                value={formData.targetServiceCost === 0 ? '' : formData.targetServiceCost}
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
          {selectedProduct && formData.targetClients && (
            <Card className="p-4 bg-muted/50">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Proyección de Resultados
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">LTV Base</p>
                  <p className="text-xl font-bold text-primary">
                    ${metrics.ltv.toLocaleString()}
                  </p>
                  {selectedProduct.priceType === 'subscription' && (
                    <p className="text-xs text-muted-foreground mt-1">
                      ${selectedProduct.price}/mes × 12 meses
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">CAC Objetivo</p>
                  <p className="text-xl font-bold">
                    ${metrics.cac.toLocaleString()}
                  </p>
                </div>

                {selectedUpsellProduct && formData.upsell_conversion_rate && (
                  <>
                    <div className="col-span-2 pt-3 border-t border-border">
                      <p className="text-sm text-muted-foreground mb-2">Impacto del Upsell</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">LTV Adicional por Cliente</p>
                          <p className="text-lg font-semibold text-green-600">
                            +${(metrics.ltvWithUpsell - metrics.ltv).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formData.upsell_conversion_rate}% conversión
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Ingreso Total Upsell</p>
                          <p className="text-lg font-semibold text-green-600">
                            +${metrics.upsellRevenue.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="col-span-2">
                      <p className="text-sm text-muted-foreground">LTV Total (con Upsell)</p>
                      <p className="text-3xl font-bold text-primary">
                        ${metrics.ltvWithUpsell.toLocaleString()}
                      </p>
                    </div>
                  </>
                )}

                <div className="col-span-2 pt-4 border-t border-border">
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
