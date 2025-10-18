import { useState } from 'react';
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
import { Product, ProductType } from '@/types/product';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface ProductDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  product?: Product;
}

export const ProductDialog = ({ open, onClose, onSave, product }: ProductDialogProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Product>>(
    product || {
      name: '',
      price: 0,
      priceType: 'one-time',
      installments: 1,
      acquisitionCost: 0,
      cost: 0,
      targetClients: 0,
      targetMonths: 12,
      isService: false,
      durationMonths: 0,
      implementationFee: 0,
      implementationMonths: 0,
      hasRecurring: false,
      recurringAmount: 0,
      recurringMonths: 0,
    }
  );
  
  const [priceOption, setPriceOption] = useState<string>(
    product?.price ? 'custom' : '500'
  );
  const [customPrice, setCustomPrice] = useState<number>(product?.price || 0);

  const priceOptions = [
    { label: '$500', value: '500' },
    { label: '$1,000', value: '1000' },
    { label: '$1,500', value: '1500' },
    { label: '$2,000', value: '2000' },
    { label: '$2,500', value: '2500' },
    { label: '$3,000', value: '3000' },
    { label: '$3,500', value: '3500' },
    { label: '$4,000', value: '4000' },
    { label: '$4,500', value: '4500' },
    { label: '$5,000', value: '5000' },
    { label: '$5,500', value: '5500' },
    { label: '$6,000', value: '6000' },
    { label: '$6,500', value: '6500' },
    { label: '$7,000', value: '7000' },
    { label: '$7,500', value: '7500' },
    { label: '$8,000', value: '8000' },
    { label: '$8,500', value: '8500' },
    { label: '$9,000', value: '9000' },
    { label: '$9,500', value: '9500' },
    { label: '$10,000', value: '10000' },
    { label: 'Personalizado', value: 'custom' },
  ];

  const handlePriceOptionChange = (value: string) => {
    setPriceOption(value);
    if (value !== 'custom') {
      const price = parseFloat(value);
      setFormData({ ...formData, price });
    } else {
      setFormData({ ...formData, price: customPrice });
    }
  };

  const handleCustomPriceChange = (value: string) => {
    const price = parseFloat(value) || 0;
    setCustomPrice(price);
    setFormData({ ...formData, price });
  };

  const handleNext = () => {
    if (!formData.name || formData.price === undefined) {
      return;
    }
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const handleSave = () => {
    if (!formData.name || formData.price === undefined) return;

    const productData: Product = {
      id: product?.id || `product-${Date.now()}`,
      name: formData.name,
      price: formData.price,
      priceType: formData.priceType || 'one-time',
      installments: formData.installments || 1,
      acquisitionCost: formData.acquisitionCost || 0,
      cost: formData.cost || 0,
      targetClients: formData.targetClients || 0,
      targetMonths: formData.targetMonths || 12,
      isService: formData.isService || false,
      durationMonths: formData.durationMonths || 0,
      implementationFee: formData.implementationFee || 0,
      implementationMonths: formData.implementationMonths || 0,
      hasRecurring: formData.hasRecurring || false,
      recurringAmount: formData.recurringAmount || 0,
      recurringMonths: formData.recurringMonths || 0,
    };

    onSave(productData);
    setCurrentStep(1);
    onClose();
  };

  const handleClose = () => {
    setCurrentStep(1);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {product ? 'Editar Producto' : 'Agregar Producto'}
          </DialogTitle>
          <div className="flex items-center gap-2 mt-4">
            <div className={`h-2 flex-1 rounded-full transition-colors ${currentStep >= 1 ? 'bg-primary' : 'bg-muted'}`} />
            <div className={`h-2 flex-1 rounded-full transition-colors ${currentStep >= 2 ? 'bg-primary' : 'bg-muted'}`} />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Paso {currentStep} de 2: {currentStep === 1 ? 'Información de Cobro' : 'Proyección y Costos'}
          </p>
        </DialogHeader>

        {currentStep === 1 && (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Producto*</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Curso de Marketing"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Precio del Producto ($)*</Label>
              <Select value={priceOption} onValueChange={handlePriceOptionChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar precio" />
                </SelectTrigger>
                <SelectContent className="bg-card z-50">
                  {priceOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {priceOption === 'custom' && (
                <Input
                  id="customPrice"
                  type="number"
                  value={customPrice}
                  onChange={(e) => handleCustomPriceChange(e.target.value)}
                  placeholder="Ingrese precio personalizado"
                  className="mt-2"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="priceType">Tipo de Precio</Label>
              <Select
                value={formData.priceType}
                onValueChange={(value: ProductType) => setFormData({ ...formData, priceType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="one-time">Pago Único</SelectItem>
                  <SelectItem value="subscription">Suscripción</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="installments">Número de Cuotas</Label>
              <Input
                id="installments"
                type="number"
                min="1"
                value={formData.installments || 1}
                onChange={(e) => setFormData({ ...formData, installments: parseInt(e.target.value) || 1 })}
                placeholder="1"
              />
              <p className="text-xs text-muted-foreground">
                1 = Pago único, 2+ = Plan de pagos
              </p>
            </div>

            <div className="border-t border-border pt-4 pb-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isService"
                  checked={formData.isService}
                  onChange={(e) => setFormData({ ...formData, isService: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="isService" className="cursor-pointer font-semibold">
                  ¿Es servicio Done For You?
                </Label>
              </div>
              <p className="text-xs text-muted-foreground mt-1 ml-6">
                Si no, se considera Infoproducto
              </p>
            </div>

            {formData.isService && (
              <div className="space-y-4">
                <div className="bg-muted/30 p-4 rounded-lg space-y-4">
                  <h3 className="font-semibold text-sm">Fee de Implementación</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="implementationFee">Monto del Fee ($)</Label>
                    <Input
                      id="implementationFee"
                      type="number"
                      value={formData.implementationFee}
                      onChange={(e) => setFormData({ ...formData, implementationFee: parseFloat(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="implementationMonths">Duración (meses)</Label>
                    <Input
                      id="implementationMonths"
                      type="number"
                      value={formData.implementationMonths}
                      onChange={(e) => setFormData({ ...formData, implementationMonths: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="bg-muted/30 p-4 rounded-lg space-y-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="hasRecurring"
                      checked={formData.hasRecurring}
                      onChange={(e) => setFormData({ ...formData, hasRecurring: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <Label htmlFor="hasRecurring" className="cursor-pointer font-semibold">
                      Tiene Recurrencia después del Fee
                    </Label>
                  </div>

                  {formData.hasRecurring && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="recurringAmount">Monto Recurrente ($)</Label>
                        <Input
                          id="recurringAmount"
                          type="number"
                          value={formData.recurringAmount}
                          onChange={(e) => setFormData({ ...formData, recurringAmount: parseFloat(e.target.value) || 0 })}
                          placeholder="0"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="recurringMonths">Duración (meses)</Label>
                        <Input
                          id="recurringMonths"
                          type="number"
                          value={formData.recurringMonths}
                          onChange={(e) => setFormData({ ...formData, recurringMonths: parseInt(e.target.value) || 0 })}
                          placeholder="0"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {!formData.isService && (
              <div className="space-y-4 bg-muted/30 p-4 rounded-lg">
                <h3 className="font-semibold text-sm">Infoproducto</h3>
                <div className="space-y-2">
                  <Label htmlFor="durationMonths">Duración (meses)</Label>
                  <Input
                    id="durationMonths"
                    type="number"
                    value={formData.durationMonths || 0}
                    onChange={(e) => setFormData({ ...formData, durationMonths: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Costo del Producto ($)</Label>
              <Input
                id="cost"
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) || 0 })}
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground">
                Costo de producción o entrega del producto
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="acquisitionCost">Costo por Adquisición ($)</Label>
              <Input
                id="acquisitionCost"
                type="number"
                value={formData.acquisitionCost}
                onChange={(e) => setFormData({ ...formData, acquisitionCost: parseFloat(e.target.value) || 0 })}
                placeholder="¿Cuánto estás dispuesto a pagar por vender este producto?"
              />
              <p className="text-xs text-muted-foreground">
                Estimado del costo que estás dispuesto a pagar por adquirir un cliente
              </p>
            </div>

            <div className="border-t border-border pt-4 mt-4">
              <h3 className="font-semibold text-base mb-4">Proyección de Ventas</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="targetClients">Meta de Clientes</Label>
                  <Input
                    id="targetClients"
                    type="number"
                    min="0"
                    value={formData.targetClients || 0}
                    onChange={(e) => setFormData({ ...formData, targetClients: parseInt(e.target.value) || 0 })}
                    placeholder="¿Cuántos clientes quieres conseguir?"
                  />
                  <p className="text-xs text-muted-foreground">
                    Número objetivo de clientes a conseguir
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="targetMonths">Plazo (meses)</Label>
                  <Input
                    id="targetMonths"
                    type="number"
                    min="1"
                    value={formData.targetMonths || 12}
                    onChange={(e) => setFormData({ ...formData, targetMonths: parseInt(e.target.value) || 12 })}
                    placeholder="12"
                  />
                  <p className="text-xs text-muted-foreground">
                    ¿En cuánto tiempo quieres conseguir estos clientes?
                  </p>
                </div>
              </div>
            </div>

            {formData.targetClients && formData.targetClients > 0 && (
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mt-4">
                <h4 className="font-semibold text-sm mb-2">Resumen de Proyección</h4>
                <div className="space-y-1 text-sm">
                  <p><span className="text-muted-foreground">Ingresos proyectados:</span> ${((formData.targetClients || 0) * (formData.price || 0)).toLocaleString()}</p>
                  <p><span className="text-muted-foreground">Inversión en marketing:</span> ${((formData.targetClients || 0) * (formData.acquisitionCost || 0)).toLocaleString()}</p>
                  <p><span className="text-muted-foreground">Plazo:</span> {formData.targetMonths || 12} meses</p>
                </div>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          {currentStep === 1 ? (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancelar
              </Button>
              <Button onClick={handleNext} disabled={!formData.name || formData.price === undefined}>
                Siguiente
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Atrás
              </Button>
              <Button onClick={handleSave}>
                Guardar Producto
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
