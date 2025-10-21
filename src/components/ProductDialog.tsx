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
import { Product, ProductType } from '@/types/product';

interface ProductDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  product?: Product;
}

export const ProductDialog = ({ open, onClose, onSave, product }: ProductDialogProps) => {
  // Initialize with product values or defaults
  const getInitialFormData = () => {
    if (product) {
      return {
        name: product.name || '',
        price: product.price || 0,
        priceType: product.priceType || 'one-time' as ProductType,
        refundRate: product.refundRate || 0,
        cost: product.cost || 0,
        churnRate: product.churnRate || 0,
      };
    }
    return {
      name: '',
      price: 0,
      priceType: 'one-time' as ProductType,
      refundRate: 0,
      cost: 0,
      churnRate: 0,
    };
  };

  const [formData, setFormData] = useState<Partial<Product>>(getInitialFormData());
  const [priceOption, setPriceOption] = useState<string>(product?.price ? 'custom' : '500');
  const [customPrice, setCustomPrice] = useState<number | ''>(product?.price || '');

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
      setFormData(prev => ({ ...prev, price }));
    } else {
      setFormData(prev => ({ ...prev, price: customPrice === '' ? 0 : customPrice }));
    }
  };

  const handleCustomPriceChange = (value: string) => {
    if (value === '') {
      setCustomPrice('');
      setFormData(prev => ({ ...prev, price: 0 }));
    } else {
      const price = parseFloat(value) || 0;
      setCustomPrice(price);
      setFormData(prev => ({ ...prev, price }));
    }
  };

  const handleSave = () => {
    if (!formData.name || formData.price === undefined) return;

    const productData: Product = {
      id: product?.id || `product-${Date.now()}`,
      name: formData.name,
      price: formData.price,
      priceType: formData.priceType || 'one-time',
      refundRate: formData.refundRate || 0,
      cost: formData.cost || 0,
      churnRate: formData.churnRate || 0,
    };

    onSave(productData);
    handleClose();
  };

  const handleClose = () => {
    // Reset form on close
    setFormData(getInitialFormData());
    setPriceOption(product?.price ? 'custom' : '500');
    setCustomPrice(product?.price || 0);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {product ? 'Editar Producto' : 'Agregar Producto'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre del Producto*</Label>
            <Input
              id="name"
              value={formData.name || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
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
                step="0.01"
                value={customPrice || ''}
                onChange={(e) => handleCustomPriceChange(e.target.value)}
                placeholder="Ingrese precio personalizado"
                className="mt-2"
                min="0"
              />
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="priceType">Tipo de Precio</Label>
            <Select
              value={formData.priceType}
              onValueChange={(value: ProductType) => setFormData(prev => ({ ...prev, priceType: value }))}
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
            <Label htmlFor="refundRate">Costo por Adquisición ($)</Label>
            <Input
              id="refundRate"
              type="number"
              step="0.01"
              value={formData.refundRate === 0 ? '' : formData.refundRate}
              onChange={(e) => setFormData(prev => ({ ...prev, refundRate: e.target.value === '' ? 0 : parseFloat(e.target.value) }))}
              placeholder="0"
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cost">Costo del Producto ($)</Label>
            <Input
              id="cost"
              type="number"
              step="0.01"
              value={formData.cost === 0 ? '' : formData.cost}
              onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value === '' ? 0 : parseFloat(e.target.value) }))}
              placeholder="0"
              min="0"
            />
          </div>

          {formData.priceType === 'subscription' && (
            <div className="space-y-2">
              <Label htmlFor="churnRate">Tasa de Churn Mensual (%) - Proyección Anual</Label>
              <Input
                id="churnRate"
                type="number"
                step="0.01"
                value={formData.churnRate === 0 ? '' : formData.churnRate}
                onChange={(e) => setFormData(prev => ({ ...prev, churnRate: e.target.value === '' ? 0 : parseFloat(e.target.value) }))}
                placeholder="0"
                min="0"
                max="100"
              />
              <p className="text-xs text-muted-foreground">
                El churn se aplicará mensualmente en la proyección de 12 meses
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!formData.name || formData.price === undefined}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
