import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { DollarSign, TrendingDown } from 'lucide-react';
import { formatNumber } from '@/lib/utils';

interface ExpenseNodeData {
  type: 'expense';
  label: string;
  monthlyAmount?: number;
  totalExpenses?: number;
  expenseCount?: number;
}

export const ExpenseNode = memo(({ data }: NodeProps<ExpenseNodeData>) => {
  const monthlyAmount = data.monthlyAmount || 0;
  const expenseCount = data.expenseCount || 0;

  return (
    <div className="relative">
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-red-500 border-2 border-background"
      />
      
      <div className="bg-card rounded-lg border-2 border-red-500 shadow-lg min-w-[280px] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 p-3">
          <div className="flex items-center gap-2 text-white">
            <div className="p-1.5 bg-white/20 rounded">
              <TrendingDown className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-xs opacity-90">Costos Fijos</p>
              <p className="font-semibold text-sm">{data.label}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Monthly Total */}
          <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-red-600 dark:text-red-400" />
              <span className="text-sm text-muted-foreground">Total Mensual</span>
            </div>
            <span className="text-lg font-bold text-red-600 dark:text-red-400">
              ${formatNumber(monthlyAmount, 2)}
            </span>
          </div>

          {/* Expense Count */}
          {expenseCount > 0 && (
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{expenseCount} gasto{expenseCount !== 1 ? 's' : ''} fijo{expenseCount !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

ExpenseNode.displayName = 'ExpenseNode';
