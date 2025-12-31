import { Node, Edge } from 'reactflow';
import { ChevronDown, DollarSign, Users, TrendingUp, ShoppingCart, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { formatNumber } from '@/lib/utils';
import { AnimatedNumber } from './AnimatedNumber';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { FixedExpense } from '@/types/expense';
import { Checkbox } from './ui/checkbox';

interface SimulationResultsProps {
  nodes: Node[];
  edges: Edge[];
  onSimulate: () => void;
  currentNodes?: Node[];
  currentEdges?: Edge[];
  clientId?: string;
}

export const SimulationResults = ({ nodes, edges, onSimulate, currentNodes, currentEdges, clientId }: SimulationResultsProps) => {
  const [openSections, setOpenSections] = useState({
    traffic: true,
    funnel: true,
    productPerformance: true,
    products: true,
    adspend: true,
    summary: true,
  });
  
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([]);
  const [selectedExpenses, setSelectedExpenses] = useState<Set<string>>(new Set());

  // Load fixed expenses
  useEffect(() => {
    const loadFixedExpenses = async () => {
      if (!clientId) return;

      const { data, error } = await supabase
        .from('fixed_expenses')
        .select('*')
        .eq('client_id', clientId);

      if (error) {
        console.error('Error loading fixed expenses:', error);
        return;
      }

      if (data) {
        const mappedExpenses: FixedExpense[] = data.map(e => ({
          id: e.id,
          user_id: e.user_id,
          client_id: e.client_id,
          name: e.name,
          category: e.category as any,
          expense_type: e.expense_type as any,
          expenseType: e.expense_type as any,
          amount: e.amount,
          recurrence_frequency: e.recurrence_frequency as any,
          recurrenceFrequency: e.recurrence_frequency as any,
          product_ids: e.product_ids || [],
          productIds: e.product_ids || [],
          created_at: e.created_at,
          updated_at: e.updated_at,
        }));
        setFixedExpenses(mappedExpenses);
        // Initialize all expenses as selected
        setSelectedExpenses(new Set(mappedExpenses.map(e => e.id)));
      }
    };

    loadFixedExpenses();
  }, [clientId]);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleToggleExpense = (expenseId: string) => {
    setSelectedExpenses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(expenseId)) {
        newSet.delete(expenseId);
      } else {
        newSet.add(expenseId);
      }
      return newSet;
    });
  };

  const handleSimulate = () => {
    setIsAnimating(true);
    setAnimationKey(prev => prev + 1);
    onSimulate();
    setTimeout(() => setIsAnimating(false), 2000);
  };

  const COLORS = {
    primary: 'hsl(217, 91%, 60%)',
    secondary: 'hsl(142, 76%, 36%)',
    accent: 'hsl(262, 83%, 58%)',
    warning: 'hsl(45, 93%, 47%)',
    success: 'hsl(142, 76%, 46%)',
    muted: 'hsl(220, 13%, 91%)',
  };

  const calculateResults = () => {
    let totalInvestment = 0;
    let totalLeads = 0;
    let totalRevenue = 0;
    let totalSales = 0;
    let totalCashCollected = 0;
    let totalPendingInstallments = 0;

    const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
    
    trafficNodes.forEach(node => {
      const data = node.data;
      const isAds = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
      
      if (isAds && data.cpm && data.impressions) {
        totalInvestment += (data.impressions * data.cpm) / 1000;
      }
    });

    trafficNodes.forEach(node => {
      const data = node.data;
      totalLeads += data.leads || 0;
    });

    // Calculate sales, revenue, and PIF metrics from sale nodes (sale, closer, checkout)
    const saleNodes = nodes.filter(n => 
      n.data.type === 'funnel' && 
      (n.data.elementType === 'sale' || n.data.elementType === 'closer' || n.data.elementType === 'checkout')
    );
    saleNodes.forEach(node => {
      totalSales += node.data.leadsOut || 0;
      totalRevenue += node.data.revenue || 0;
      totalCashCollected += node.data.cashCollected || 0;
      totalPendingInstallments += node.data.pendingInstallments || 0;
    });

    // Calculate monthly fixed expenses (only selected ones)
    let totalFixedExpenses = 0;
    fixedExpenses.forEach(expense => {
      // Skip if not selected
      if (!selectedExpenses.has(expense.id)) {
        return;
      }
      
      if (expense.expense_type === 'one_time') {
        // One-time expenses are not included in monthly calculations
        return;
      }
      
      // For recurring expenses, convert to monthly amount
      let monthlyAmount = expense.amount;
      if (expense.recurrence_frequency === 'quarterly') {
        monthlyAmount = expense.amount / 3;
      } else if (expense.recurrence_frequency === 'semi_annual') {
        monthlyAmount = expense.amount / 6;
      } else if (expense.recurrence_frequency === 'annual') {
        monthlyAmount = expense.amount / 12;
      }
      
      totalFixedExpenses += monthlyAmount;
    });

    const roas = totalInvestment > 0 ? (totalRevenue / totalInvestment) : 0;
    const roasCashCollected = totalInvestment > 0 ? (totalCashCollected / totalInvestment) : 0;
    const cpa = totalSales > 0 ? (totalInvestment / totalSales) : 0;
    const conversionRate = totalLeads > 0 ? ((totalSales / totalLeads) * 100) : 0;
    const netProfit = totalRevenue - totalInvestment - totalFixedExpenses;
    const cashRatio = totalRevenue > 0 ? ((totalCashCollected / totalRevenue) * 100) : 0;

    return {
      totalInvestment: totalInvestment.toFixed(2),
      totalLeads,
      totalSales,
      totalRevenue: totalRevenue.toFixed(2),
      totalCashCollected: totalCashCollected.toFixed(2),
      totalPendingInstallments: totalPendingInstallments.toFixed(2),
      cashRatio: cashRatio.toFixed(1),
      totalFixedExpenses: totalFixedExpenses.toFixed(2),
      netProfit: netProfit.toFixed(2),
      roas: roas.toFixed(2),
      roasCashCollected: roasCashCollected.toFixed(2),
      cpa: cpa.toFixed(2),
      conversionRate: conversionRate.toFixed(2),
    };
  };

  const results = calculateResults();
  const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
  const funnelNodes = nodes.filter(n => n.data.type === 'funnel' && n.data.elementType !== 'sale' && n.data.elementType !== 'closer' && n.data.elementType !== 'checkout');
  const saleNodes = nodes.filter(n => 
    n.data.type === 'funnel' && 
    (n.data.elementType === 'sale' || n.data.elementType === 'closer' || n.data.elementType === 'checkout')
  );
  
  const hasData = (currentNodes || nodes).length > 0;
  
  // Calculate adspend breakdown by source
  const adspendBySource: { [key: string]: { label: string; investment: number; impressions: number; cpm: number } } = {};
  trafficNodes.forEach(node => {
    const data = node.data;
    const isAds = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
    
    if (isAds && data.cpm && data.impressions) {
      const investment = (data.impressions * data.cpm) / 1000;
      adspendBySource[node.id] = {
        label: data.label,
        investment,
        impressions: data.impressions,
        cpm: data.cpm
      };
    }
  });
  
  // Calculate product revenues grouped by product
  const productRevenues: { [key: string]: { name: string; price: number; cost: number; sales: number; revenue: number; deliveryCost: number; margin: number } } = {};
  saleNodes.forEach(node => {
    if (node.data.productId) {
      const sales = node.data.leadsOut || 0;
      const revenue = node.data.revenue || 0;
      
      if (!productRevenues[node.data.productId]) {
        // Find product details from the products array passed to the node
        const product = node.data.products?.find((p: any) => p.id === node.data.productId);
        const deliveryCost = (product?.cost || 0) * sales;
        const margin = revenue - deliveryCost;
        
        productRevenues[node.data.productId] = {
          name: product?.name || 'Producto',
          price: product?.price || 0,
          cost: product?.cost || 0,
          sales: 0,
          revenue: 0,
          deliveryCost: 0,
          margin: 0
        };
      }
      const product = node.data.products?.find((p: any) => p.id === node.data.productId);
      const deliveryCost = (product?.cost || 0) * sales;
      
      productRevenues[node.data.productId].sales += sales;
      productRevenues[node.data.productId].revenue += revenue;
      productRevenues[node.data.productId].deliveryCost += deliveryCost;
      productRevenues[node.data.productId].margin += (revenue - deliveryCost);
    }
  });
  
  // Debug logs
  console.log('🔍 Debug Rendimiento de Productos:');
  console.log('- saleNodes:', saleNodes.length);
  console.log('- productRevenues:', Object.keys(productRevenues).length);
  console.log('- productRevenues data:', productRevenues);

  return (
    <div className="h-full flex flex-col bg-muted/30">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card">
        <h2 className="text-lg font-bold">Resultados</h2>
        <p className="text-xs text-muted-foreground">
          {hasData ? 'Métricas de simulación' : 'Agrega elementos y simula'}
        </p>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {hasData && (
          <>
            {/* Traffic Sources Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('traffic')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.traffic ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Fuentes de Tráfico</span>
                </div>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  {trafficNodes.length}
                </span>
              </button>
              
              {openSections.traffic && (
                <div className="p-3 space-y-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">Leads Generados</p>
                  
                  {/* Pie Chart */}
                  {trafficNodes.length > 0 && (
                    <div className="h-48 animate-fade-in">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={trafficNodes.map(node => ({
                              name: node.data.label,
                              value: node.data.leads || 0
                            }))}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={60}
                            fill="#8884d8"
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={1500}
                          >
                            {trafficNodes.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.values(COLORS).length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  
                  {trafficNodes.map(node => (
                    <div key={node.id} className="flex justify-between text-sm py-1">
                      <span className="text-muted-foreground">{node.data.label}</span>
                      <AnimatedNumber 
                        key={`${animationKey}-${node.id}`}
                        value={node.data.leads || 0} 
                        className="font-semibold"
                      />
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-2 border-t border-border mt-2">
                    <span className="font-semibold text-yellow-500">Total</span>
                    <AnimatedNumber 
                      key={`${animationKey}-total-leads`}
                      value={results.totalLeads} 
                      className="font-bold text-yellow-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Funnel Elements Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('funnel')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.funnel ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Elementos del Embudo</span>
                </div>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  {funnelNodes.length}
                </span>
              </button>
              
              {openSections.funnel && (
                <div className="p-3 space-y-3 border-t border-border">
                  {funnelNodes.map(node => (
                    <div key={node.id} className="space-y-1">
                      <p className="text-sm font-medium">{node.data.label}</p>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Leads Entrantes</span>
                        <span className="font-semibold">{formatNumber(node.data.leadsIn || 0)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-green-500">Convertidos</span>
                        <span className="font-semibold text-green-500">{formatNumber(node.data.leadsOut || 0)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-red-500">No convertidos</span>
                        <span className="font-semibold text-red-500">{formatNumber(node.data.leadsNotConverted || 0)}</span>
                      </div>
                      <div className="flex justify-between text-xs pt-1 border-t border-border/50">
                        <span className="text-muted-foreground">Tasa conversión</span>
                        <span className="font-semibold">{node.data.conversionRate || 0}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Performance Section - NEW */}
            {saleNodes.length > 0 && Object.keys(productRevenues).length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('productPerformance')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.productPerformance ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Rendimiento de Productos</span>
                  </div>
                  <span className="text-xs bg-purple-500/10 text-purple-500 px-2 py-1 rounded">
                    {Object.keys(productRevenues).length}
                  </span>
                </button>
                
                {openSections.productPerformance && (
                  <div className="p-3 space-y-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Análisis de Facturación y Costos</p>
                    
                    {Object.entries(productRevenues).map(([id, data]) => (
                      <div key={id} className="space-y-2 pb-3 border-b border-border/50 last:border-0">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-semibold text-sm">{data.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatNumber(data.sales)} ventas
                          </span>
                        </div>
                        
                        {/* Facturación */}
                        <div className="flex justify-between text-xs">
                          <span className="text-green-500">💰 Facturación</span>
                          <AnimatedNumber 
                            key={`${animationKey}-revenue-${id}`}
                            value={data.revenue}
                            decimals={2}
                            prefix="$"
                            className="font-semibold text-green-500"
                          />
                        </div>
                        
                        {/* Costo de Entrega */}
                        <div className="flex justify-between text-xs">
                          <span className="text-red-500">📦 Costo de Entrega</span>
                          <AnimatedNumber 
                            key={`${animationKey}-delivery-${id}`}
                            value={data.deliveryCost}
                            decimals={2}
                            prefix="$"
                            className="font-semibold text-red-500"
                          />
                        </div>
                        
                        {/* Detalle de costo unitario */}
                        <div className="flex justify-between text-xs text-muted-foreground ml-4">
                          <span>Costo unitario: ${formatNumber(data.cost, 2)}</span>
                          <span>{formatNumber(data.sales)} × ${formatNumber(data.cost, 2)}</span>
                        </div>
                        
                        {/* Margen de Contribución */}
                        <div className="flex justify-between text-xs pt-2 border-t border-border/30">
                          <span className="font-medium text-primary">💎 Margen de Contribución</span>
                          <AnimatedNumber 
                            key={`${animationKey}-margin-${id}`}
                            value={data.margin}
                            decimals={2}
                            prefix="$"
                            className={`font-bold ${data.margin >= 0 ? 'text-primary' : 'text-red-500'}`}
                          />
                        </div>
                        
                        {/* Margen % */}
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Margen (%)</span>
                          <span className="font-semibold">
                            {data.revenue > 0 ? formatNumber((data.margin / data.revenue) * 100, 1) : '0'}%
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    {/* Totales */}
                    <div className="pt-3 border-t-2 border-border space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-green-500">Total Facturación</span>
                        <AnimatedNumber 
                          key={`${animationKey}-total-product-revenue`}
                          value={Object.values(productRevenues).reduce((sum, p) => sum + p.revenue, 0)}
                          decimals={2}
                          prefix="$"
                          className="font-bold text-green-500"
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-red-500">Total Costos de Entrega</span>
                        <AnimatedNumber 
                          key={`${animationKey}-total-delivery`}
                          value={Object.values(productRevenues).reduce((sum, p) => sum + p.deliveryCost, 0)}
                          decimals={2}
                          prefix="$"
                          className="font-bold text-red-500"
                        />
                      </div>
                      <div className="flex justify-between text-sm pt-2 border-t border-border">
                        <span className="font-semibold text-primary">Margen Total</span>
                        <AnimatedNumber 
                          key={`${animationKey}-total-margin`}
                          value={Object.values(productRevenues).reduce((sum, p) => sum + p.margin, 0)}
                          decimals={2}
                          prefix="$"
                          className="font-bold text-primary"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}


            {/* Products Revenue Section - RESULTADOS Y RENDIMIENTO POR PRODUCTO */}
            {saleNodes.length > 0 && Object.keys(productRevenues).length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('products')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.products ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Resultados y Rendimiento por Producto</span>
                  </div>
                  <span className="text-xs bg-green-500/10 text-green-500 px-2 py-1 rounded">
                    {Object.keys(productRevenues).length}
                  </span>
                </button>
                
                {openSections.products && (
                  <div className="p-3 space-y-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Facturación Mensual</p>
                    
                    {/* Pie Chart */}
                    {Object.keys(productRevenues).length > 0 && (
                      <div className="h-48 animate-fade-in">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={Object.entries(productRevenues).map(([id, data]) => ({
                                name: data.name,
                                value: data.revenue
                              }))}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                              outerRadius={60}
                              fill="#8884d8"
                              dataKey="value"
                              animationBegin={0}
                              animationDuration={1500}
                            >
                              {Object.entries(productRevenues).map((_, index) => (
                                <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.values(COLORS).length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => `$${formatNumber(value, 2)}`} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                    
                    {Object.entries(productRevenues).map(([id, data]) => (
                      <div key={id} className="space-y-1 pb-2 border-b border-border/50 last:border-0">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm">{data.name}</span>
                          <AnimatedNumber 
                            key={`${animationKey}-${id}`}
                            value={data.revenue}
                            decimals={2}
                            prefix="$"
                            className="font-bold text-green-500"
                          />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>
                            <AnimatedNumber value={data.sales} /> ventas × ${formatNumber(data.price, 2)}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm pt-2 border-t border-border">
                      <span className="font-semibold text-yellow-500">Total</span>
                      <AnimatedNumber 
                        key={`${animationKey}-total-revenue`}
                        value={parseFloat(results.totalRevenue)}
                        decimals={2}
                        prefix="$"
                        className="font-bold text-yellow-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CAC Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">CAC</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="flex items-center gap-2 p-2 bg-primary/5 rounded animate-scale-in">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Costo por Adquisición</p>
                      <AnimatedNumber 
                        key={`${animationKey}-cpa`}
                        value={parseFloat(results.cpa)}
                        decimals={2}
                        prefix="$"
                        className="text-lg font-bold text-primary"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ROAS Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">ROAS</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded animate-scale-in">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Retorno de Inversión Publicitaria</p>
                      <AnimatedNumber 
                        key={`${animationKey}-roas`}
                        value={parseFloat(results.roas)}
                        decimals={2}
                        suffix="x"
                        className="text-lg font-bold text-green-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Adspend Breakdown Section - GASTOS POR DAR SERVICIO */}
            {Object.keys(adspendBySource).length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('adspend')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.adspend ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Gastos por Dar Servicio</span>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                    {Object.keys(adspendBySource).length}
                  </span>
                </button>
                
                {openSections.adspend && (
                  <div className="p-3 space-y-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Inversión por Fuente</p>
                    
                    {/* Pie Chart */}
                    {Object.keys(adspendBySource).length > 0 && (
                      <div className="h-48 animate-fade-in">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={Object.entries(adspendBySource).map(([id, data]) => ({
                                name: data.label,
                                value: data.investment
                              }))}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                              outerRadius={60}
                              fill="#8884d8"
                              dataKey="value"
                              animationBegin={0}
                              animationDuration={1500}
                            >
                              {Object.entries(adspendBySource).map((_, index) => (
                                <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.values(COLORS).length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => `$${formatNumber(value, 2)}`} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                    
                    {Object.entries(adspendBySource).map(([id, data]) => (
                      <div key={id} className="space-y-1 pb-2 border-b border-border/50 last:border-0">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm">{data.label}</span>
                          <AnimatedNumber 
                            key={`${animationKey}-${id}`}
                            value={data.investment}
                            decimals={2}
                            prefix="$"
                            className="font-bold text-primary"
                          />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>CPM: ${formatNumber(data.cpm, 2)}</span>
                          <AnimatedNumber value={data.impressions} suffix=" impresiones" />
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm pt-2 border-t border-border">
                      <span className="font-semibold text-yellow-500">Total Adspend</span>
                      <AnimatedNumber 
                        key={`${animationKey}-total-investment`}
                        value={parseFloat(results.totalInvestment)}
                        decimals={2}
                        prefix="$"
                        className="font-bold text-yellow-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* COSTOS FIJOS Section */}
            {fixedExpenses.filter(e => e.expense_type === 'recurring').length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('summary')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Costos Fijos del Negocio</span>
                  </div>
                  <span className="text-xs bg-red-500/10 text-red-500 px-2 py-1 rounded">
                    {selectedExpenses.size}/{fixedExpenses.filter(e => e.expense_type === 'recurring').length}
                  </span>
                </button>
                
                {openSections.summary && (
                  <div className="p-3 space-y-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Gastos Mensuales Recurrentes</p>
                    
                    {fixedExpenses
                      .filter(expense => expense.expense_type === 'recurring')
                      .map(expense => {
                        let monthlyAmount = expense.amount;
                        if (expense.recurrence_frequency === 'quarterly') {
                          monthlyAmount = expense.amount / 3;
                        } else if (expense.recurrence_frequency === 'semi_annual') {
                          monthlyAmount = expense.amount / 6;
                        } else if (expense.recurrence_frequency === 'annual') {
                          monthlyAmount = expense.amount / 12;
                        }

                        const frequencyLabel = expense.recurrence_frequency === 'monthly' ? 'Mensual' :
                          expense.recurrence_frequency === 'quarterly' ? 'Trimestral' :
                          expense.recurrence_frequency === 'semi_annual' ? 'Semestral' : 'Anual';

                        const isSelected = selectedExpenses.has(expense.id);

                        return (
                          <div 
                            key={expense.id} 
                            className={`flex items-center gap-2 text-sm py-2 border-b border-border/30 last:border-0 transition-all ${
                              !isSelected ? 'opacity-70' : ''
                            }`}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleToggleExpense(expense.id)}
                              className="h-4 w-4"
                            />
                            <div className="flex-1 flex justify-between">
                              <div>
                                <span className={!isSelected ? 'text-muted-foreground/70' : 'text-muted-foreground'}>
                                  {expense.name}
                                </span>
                                <span className="text-xs text-muted-foreground/60 ml-2">({frequencyLabel})</span>
                              </div>
                              <AnimatedNumber 
                                key={`${animationKey}-expense-${expense.id}`}
                                value={monthlyAmount}
                                decimals={2}
                                prefix="$"
                                className={`font-semibold ${!isSelected ? 'text-muted-foreground' : 'text-red-500'}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    
                    <div className="flex justify-between text-sm pt-2 border-t border-border">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-red-500">Total Mensual</span>
                        <span className="text-xs text-muted-foreground">
                          {selectedExpenses.size} de {fixedExpenses.filter(e => e.expense_type === 'recurring').length} gastos incluidos
                        </span>
                      </div>
                      <AnimatedNumber 
                        key={`${animationKey}-total-fixed-expenses`}
                        value={parseFloat(results.totalFixedExpenses)}
                        decimals={2}
                        prefix="$"
                        className="font-bold text-red-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FACTURACIÓN Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Facturación</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded animate-scale-in">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Facturación Total</p>
                      <AnimatedNumber 
                        key={`${animationKey}-summary-revenue`}
                        value={parseFloat(results.totalRevenue)}
                        decimals={2}
                        prefix="$"
                        className="text-lg font-bold text-green-500"
                      />
                    </div>
                  </div>
                  
                  {/* ROAS metrics */}
                  <div className="space-y-2 pt-2 border-t border-border/50">
                    <div className="flex justify-between text-sm">
                      <span className="text-primary flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        ROAS
                      </span>
                      <AnimatedNumber 
                        key={`${animationKey}-roas`}
                        value={parseFloat(results.roas)}
                        decimals={2}
                        suffix="x"
                        className="font-semibold text-primary"
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600 flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        ROAS Cash Collected
                      </span>
                      <AnimatedNumber 
                        key={`${animationKey}-roas-cash`}
                        value={parseFloat(results.roasCashCollected)}
                        decimals={2}
                        suffix="x"
                        className="font-semibold text-green-600"
                      />
                    </div>
                  </div>
                  
                  {/* Cash Collected metrics - only show if there are pending installments */}
                  {parseFloat(results.totalPendingInstallments) > 0 && (
                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <div className="flex justify-between text-sm">
                        <span className="text-green-600 flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Cash Collected
                        </span>
                        <AnimatedNumber 
                          key={`${animationKey}-cash-collected`}
                          value={parseFloat(results.totalCashCollected)}
                          decimals={2}
                          prefix="$"
                          className="font-semibold text-green-600"
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-amber-500 flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          Cuotas Pendientes
                        </span>
                        <AnimatedNumber 
                          key={`${animationKey}-pending-installments`}
                          value={parseFloat(results.totalPendingInstallments)}
                          decimals={2}
                          prefix="$"
                          className="font-semibold text-amber-500"
                        />
                      </div>
                      <div className="flex justify-between text-xs pt-1 border-t border-border/30">
                        <span className="text-muted-foreground">Ratio Cash/Facturación</span>
                        <span className="font-semibold">{results.cashRatio}%</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* GANANCIA NETA Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Ganancia Neta</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  {parseFloat(results.totalFixedExpenses) > 0 && (
                    <div className="flex justify-between text-sm pb-2 border-b border-border/50">
                      <span className="text-muted-foreground">Costos Fijos (Mensuales)</span>
                      <AnimatedNumber 
                        key={`${animationKey}-fixed-expenses`}
                        value={parseFloat(results.totalFixedExpenses)}
                        decimals={2}
                        prefix="-$"
                        className="font-semibold text-red-500"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded animate-scale-in">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Ganancia Neta</p>
                      <AnimatedNumber 
                        key={`${animationKey}-net-profit`}
                        value={parseFloat(results.netProfit)}
                        decimals={2}
                        prefix="$"
                        className="text-lg font-bold text-green-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Fixed Simulate Button */}
      <div className="p-4 border-t border-border bg-card">
        <Button 
          onClick={handleSimulate} 
          className="w-full gap-2 relative overflow-hidden group"
          size="lg"
          disabled={!hasData || isAnimating}
        >
          <div className={`absolute inset-0 bg-gradient-to-r from-primary via-accent to-secondary opacity-0 group-hover:opacity-20 transition-opacity ${isAnimating ? 'animate-pulse' : ''}`} />
          {isAnimating ? (
            <>
              <Zap className="h-5 w-5 animate-pulse" />
              Calculando...
            </>
          ) : (
            <>
              <Play className="h-5 w-5" />
              Simular
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
