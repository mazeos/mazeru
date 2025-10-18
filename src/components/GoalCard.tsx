import { Goal } from '@/types/goal';
import { Product } from '@/types/product';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { MoreVertical, Trash2, Edit, TrendingUp, DollarSign, Users, TrendingDown, Banknote } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Progress } from './ui/progress';

interface GoalCardProps {
  goal: Goal;
  product?: Product;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
}

export const GoalCard = ({ goal, product, onEdit, onDelete }: GoalCardProps) => {
  // Fixed projection to 12 months for LTV calculation
  const projectionMonths = 12;
  
  // Calculate total revenue and net profit
  // LTV is already calculated and stored in goal.calculatedLtv
  const totalRevenue = (goal.calculatedLtv || 0) * goal.targetClients;
  
  // Total costs = acquisition cost + (service cost × months) for all clients
  const totalAcquisitionCost = goal.targetAcquisitionCost * goal.targetClients;
  const totalServiceCost = goal.targetServiceCost * goal.targetClients * projectionMonths;
  const totalCosts = totalAcquisitionCost + totalServiceCost;
  
  const netProfit = totalRevenue - totalCosts;
  
  const getRatioColor = (ratio: number) => {
    if (ratio === 0) return 'text-muted-foreground';
    if (ratio <= 0.33) return 'text-green-500';
    if (ratio <= 0.5) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getRatioProgress = (ratio: number) => {
    // Invert the progress: lower ratio is better
    return Math.max(0, 100 - (ratio * 100));
  };

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-lg mb-1">{goal.name}</h3>
          {product && (
            <p className="text-sm text-muted-foreground">
              Producto: {product.name}
            </p>
          )}
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(goal)}>
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onDelete(goal.id)}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Users className="h-3 w-3" />
            <span>Clientes</span>
          </div>
          <p className="text-xl font-bold">{goal.targetClients}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <TrendingUp className="h-3 w-3" />
            <span>LTV</span>
          </div>
          <p className="text-xl font-bold text-primary">
            ${(goal.calculatedLtv || 0).toLocaleString()}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <DollarSign className="h-3 w-3" />
            <span>CAC deseado</span>
          </div>
          <p className="text-xl font-bold">
            ${goal.targetAcquisitionCost.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Revenue & Profit */}
      <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-border">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Banknote className="h-3 w-3" />
            <span>Facturación Total</span>
          </div>
          <p className="text-lg font-semibold text-green-600">
            ${totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <TrendingDown className="h-3 w-3" />
            <span>Ganancia Neta Total</span>
          </div>
          <p className={`text-lg font-semibold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${netProfit.toLocaleString()}
          </p>
        </div>
      </div>

      {/* CAC/LTV Ratio */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Ratio CAC/LTV</span>
          <span className={`text-lg font-bold ${getRatioColor(goal.cacLtvRatio || 0)}`}>
            {((goal.cacLtvRatio || 0) * 100).toFixed(1)}%
          </span>
        </div>
        <Progress 
          value={getRatioProgress(goal.cacLtvRatio || 0)} 
          className="h-2"
        />
        <p className="text-xs text-muted-foreground text-right">
          {goal.cacLtvRatio && goal.cacLtvRatio <= 0.33 
            ? 'Excelente' 
            : goal.cacLtvRatio && goal.cacLtvRatio <= 0.5 
            ? 'Bueno' 
            : goal.cacLtvRatio 
            ? 'Necesita mejorar'
            : 'Sin datos'}
        </p>
      </div>
    </Card>
  );
};
