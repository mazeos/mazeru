import { FixedExpense, ExpenseCategory, RecurrenceFrequency } from '@/types/expense';
import { Product } from '@/types/product';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { MoreVertical, Edit, Trash2, DollarSign, Calendar, Package } from 'lucide-react';

interface FixedExpenseCardProps {
  expense: FixedExpense;
  products: Product[];
  onEdit: (expense: FixedExpense) => void;
  onDelete: (id: string) => void;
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

export const FixedExpenseCard = ({ expense, products, onEdit, onDelete }: FixedExpenseCardProps) => {
  const associatedProducts = products.filter(p => expense.product_ids?.includes(p.id));

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{expense.name}</CardTitle>
            <Badge variant="outline" className="mt-2">
              {categoryLabels[expense.category]}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(expense)}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(expense.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Amount */}
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <span className="text-2xl font-bold">
            ${expense.amount.toLocaleString()}
          </span>
        </div>

        {/* Type & Frequency */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {expense.expense_type === 'recurring' ? (
            <span>
              Recurrente - {expense.recurrence_frequency ? frequencyLabels[expense.recurrence_frequency] : 'Mensual'}
            </span>
          ) : (
            <span>Gasto Único</span>
          )}
        </div>

        {/* Associated Products */}
        {associatedProducts.length > 0 && (
          <div className="pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Package className="h-4 w-4" />
              <span>Productos asociados:</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {associatedProducts.map(product => (
                <Badge key={product.id} variant="secondary" className="text-xs">
                  {product.name}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
