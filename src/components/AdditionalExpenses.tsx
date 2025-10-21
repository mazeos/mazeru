import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Percent, DollarSign } from 'lucide-react';

export const AdditionalExpenses = () => {
  const [paymentProcessorFee, setPaymentProcessorFee] = useState(2.9);
  const [salesCommission, setSalesCommission] = useState(10);

  return (
    <div className="space-y-4">
      <div className="px-6 pt-6">
        <h2 className="text-2xl font-bold mb-2">Gastos Adicionales</h2>
        <p className="text-muted-foreground">
          Configura los gastos operacionales que afectan tus márgenes
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/20">
                <Percent className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-lg">Procesadores de Pago</CardTitle>
                <CardDescription>Comisión por transacción</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="payment-fee">Porcentaje de Comisión (%)</Label>
              <Input
                id="payment-fee"
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={paymentProcessorFee || ''}
                onChange={(e) => setPaymentProcessorFee(e.target.value === '' ? 0 : parseFloat(e.target.value))}
                className="text-lg font-semibold"
              />
            </div>

            <div className="p-4 rounded-lg bg-muted space-y-2">
              <div className="text-sm text-muted-foreground">Ejemplos comunes:</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Stripe:</span>
                  <span className="font-medium">2.9% + $0.30</span>
                </div>
                <div className="flex justify-between">
                  <span>PayPal:</span>
                  <span className="font-medium">3.49% + $0.49</span>
                </div>
                <div className="flex justify-between">
                  <span>Mercado Pago:</span>
                  <span className="font-medium">3.99%</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="text-sm text-muted-foreground mb-1">En una venta de $100:</div>
              <div className="text-2xl font-bold text-primary">
                ${(paymentProcessorFee / 100 * 100).toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground">costo del procesador</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/20">
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <CardTitle className="text-lg">Comisiones de Venta</CardTitle>
                <CardDescription>Pago al equipo comercial</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sales-commission">Porcentaje de Comisión (%)</Label>
              <Input
                id="sales-commission"
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={salesCommission || ''}
                onChange={(e) => setSalesCommission(e.target.value === '' ? 0 : parseFloat(e.target.value))}
                className="text-lg font-semibold"
              />
            </div>

            <div className="p-4 rounded-lg bg-muted space-y-2">
              <div className="text-sm text-muted-foreground">Rangos típicos:</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>B2C (Alto ticket):</span>
                  <span className="font-medium">5-15%</span>
                </div>
                <div className="flex justify-between">
                  <span>B2B (Software):</span>
                  <span className="font-medium">10-20%</span>
                </div>
                <div className="flex justify-between">
                  <span>Alto volumen:</span>
                  <span className="font-medium">2-8%</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="text-sm text-muted-foreground mb-1">En una venta de $100:</div>
              <div className="text-2xl font-bold text-primary">
                ${(salesCommission / 100 * 100).toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground">comisión del vendedor</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-muted/50 mx-6 mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Resumen de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Procesador de pago</div>
              <div className="text-2xl font-bold">{paymentProcessorFee.toFixed(2)}%</div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Comisión de venta</div>
              <div className="text-2xl font-bold">{salesCommission.toFixed(2)}%</div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Total gastos variables</div>
              <div className="text-2xl font-bold text-destructive">
                {(paymentProcessorFee + salesCommission).toFixed(2)}%
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
