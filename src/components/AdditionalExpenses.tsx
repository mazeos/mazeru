import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { CreditCard, Users } from 'lucide-react';

interface AdditionalExpensesProps {
  simulationId: string;
  clientId: string;
}

export const AdditionalExpenses = ({ simulationId, clientId }: AdditionalExpensesProps) => {
  const [paymentProcessorFee, setPaymentProcessorFee] = useState(0);
  const [salesCommission, setSalesCommission] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpenses();
  }, [simulationId]);

  const loadExpenses = async () => {
    try {
      const { data, error } = await supabase
        .from('simulations')
        .select('additional_expenses')
        .eq('id', simulationId)
        .single();

      if (error) throw error;

      if (data?.additional_expenses) {
        const expenses = data.additional_expenses as any;
        setPaymentProcessorFee(expenses.paymentProcessorFee || 0);
        setSalesCommission(expenses.salesCommission || 0);
      }
    } catch (error: any) {
      console.error('Error al cargar gastos:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveExpenses = async (field: 'paymentProcessorFee' | 'salesCommission', value: number) => {
    try {
      const expenses = {
        paymentProcessorFee: field === 'paymentProcessorFee' ? value : paymentProcessorFee,
        salesCommission: field === 'salesCommission' ? value : salesCommission,
      };

      const { error } = await supabase
        .from('simulations')
        .update({ additional_expenses: expenses as any })
        .eq('id', simulationId);

      if (error) throw error;
      toast.success('Gastos guardados');
    } catch (error: any) {
      toast.error('Error al guardar: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Gastos Adicionales</h2>
        <p className="text-muted-foreground">
          Configure los porcentajes de gastos adicionales que afectan los ingresos
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Procesador de Pagos</CardTitle>
                <CardDescription>Comisión del procesador (%)</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="payment-processor">Porcentaje de Comisión</Label>
              <div className="flex items-center gap-2">
              <Input
                id="payment-processor"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={paymentProcessorFee || ''}
                onChange={(e) => {
                  const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                  setPaymentProcessorFee(value);
                  saveExpenses('paymentProcessorFee', value);
                }}
                className="flex-1"
              />
                <span className="text-muted-foreground">%</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Ejemplo: Stripe (2.9%), PayPal (3.5%), etc.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Equipo de Ventas</CardTitle>
                <CardDescription>Comisión del equipo (%)</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="sales-commission">Porcentaje de Comisión</Label>
              <div className="flex items-center gap-2">
              <Input
                id="sales-commission"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={salesCommission || ''}
                onChange={(e) => {
                  const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                  setSalesCommission(value);
                  saveExpenses('salesCommission', value);
                }}
                className="flex-1"
              />
                <span className="text-muted-foreground">%</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Comisión para closers, vendedores, afiliados, etc.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Gastos totales por venta:</span>
              <span className="font-medium">
                {(paymentProcessorFee + salesCommission).toFixed(2)}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Estos porcentajes se aplicarán automáticamente a los ingresos calculados en la simulación
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
