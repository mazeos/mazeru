import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { FixedExpense, ExpenseCategory, ExpenseType, RecurrenceFrequency } from '@/types/expense';
import { Product } from '@/types/product';
import { DollarSign, Tag, Calendar } from 'lucide-react';

interface FixedExpenseDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (expense: Partial<FixedExpense>) => void;
  expense?: FixedExpense;
  products: Product[];
}

const categoryLabels: Record<ExpenseCategory, string> = {
  marketing_team: 'Equipo de Marketing',
  sales_team: 'Equipo de Venta',
  operations_team: 'Equipo de Operaciones',
  software: 'Softwares',
  tools: 'Herramientas',
  suppliers: 'Proveedores'
};

const frequencyLabels: Record<RecurrenceFrequency, string> = {
  monthly: 'Mensual',
  quarterly: 'Trimestral',
  semi_annual: 'Semestral',
  annual: 'Anual'
};

export const FixedExpenseDialog = ({ open, onClose, onSave, expense, products }: FixedExpenseDialogProps) => {
  const [formData, setFormData] = useState<Partial<FixedExpense>>({
    name: '',
    category: 'marketing_team',
    expense_type: 'recurring',
    amount: 0,
    recurrence_frequency: 'monthly',
    product_ids: []
  });

  useEffect(() => {
    if (expense) {
      setFormData({
        name: expense.name,
        category: expense.category,
        expense_type: expense.expense_type,
        amount: expense.amount,
        recurrence_frequency: expense.recurrence_frequency,
        product_ids: expense.product_ids || []
      });
    }
  }, [expense]);

  const handleClose = () => {
    setFormData({
      name: '',
      category: 'marketing_team',
      expense_type: 'recurring',
      amount: 0,
      recurrence_frequency: 'monthly',
      product_ids: []
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    handleClose();
  };

  const toggleProduct = (productId: string) => {
    const currentIds = formData.product_ids || [];
    if (currentIds.includes(productId)) {
      setFormData(prev => ({
        ...prev,
        product_ids: currentIds.filter(id => id !== productId)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        product_ids: [...currentIds, productId]
      }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {expense ? 'Editar Gasto Fijo' : 'Nuevo Gasto Fijo'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              <Tag className="h-4 w-4 inline mr-2" />
              Nombre del Gasto
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Ej: Salarios del equipo de marketing"
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Categoría</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as ExpenseCategory }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(categoryLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Expense Type */}
          <div className="space-y-2">
            <Label>Tipo de Gasto</Label>
            <RadioGroup
              value={formData.expense_type}
              onValueChange={(value) => setFormData(prev => ({ 
                ...prev, 
                expense_type: value as ExpenseType,
                recurrence_frequency: value === 'one_time' ? null : 'monthly'
              }))}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="recurring" id="recurring" />
                <Label htmlFor="recurring" className="font-normal cursor-pointer">
                  Recurrente
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="one_time" id="one_time" />
                <Label htmlFor="one_time" className="font-normal cursor-pointer">
                  Único
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Recurrence Frequency */}
          {formData.expense_type === 'recurring' && (
            <div className="space-y-2">
              <Label htmlFor="frequency">
                <Calendar className="h-4 w-4 inline mr-2" />
                Frecuencia de Recurrencia
              </Label>
              <Select
                value={formData.recurrence_frequency || 'monthly'}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  recurrence_frequency: value as RecurrenceFrequency 
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(frequencyLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">
              <DollarSign className="h-4 w-4 inline mr-2" />
              Monto
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount === 0 ? '' : formData.amount}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                amount: e.target.value === '' ? 0 : parseFloat(e.target.value) 
              }))}
              placeholder="0.00"
              min="0"
              required
            />
          </div>

          {/* Products */}
          {products.length > 0 && (
            <div className="space-y-2">
              <Label>Productos Asociados</Label>
              <div className="border border-border rounded-lg p-4 space-y-2 max-h-40 overflow-y-auto">
                {products.map((product) => (
                  <div key={product.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`product-${product.id}`}
                      checked={(formData.product_ids || []).includes(product.id)}
                      onCheckedChange={() => toggleProduct(product.id)}
                    />
                    <Label 
                      htmlFor={`product-${product.id}`}
                      className="font-normal cursor-pointer flex-1"
                    >
                      {product.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {expense ? 'Actualizar' : 'Crear'} Gasto
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
