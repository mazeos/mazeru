import { Node, Edge } from 'reactflow';
import { ChevronDown, DollarSign, Users, TrendingUp, ShoppingCart, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { formatNumber } from '@/lib/utils';
import { AnimatedNumber } from './AnimatedNumber';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface SimulationResultsProps {
  nodes: Node[];
  edges: Edge[];
  onSimulate: () => void;
  currentNodes?: Node[];
  currentEdges?: Edge[];
}

export const SimulationResults = ({ nodes, edges, onSimulate, currentNodes, currentEdges }: SimulationResultsProps) => {
  const [openSections, setOpenSections] = useState({
    traffic: true,
    funnel: true,
    products: true,
    adspend: true,
    summary: true,
  });
  
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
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

    // Calculate sales and revenue from sale nodes
    const saleNodes = nodes.filter(n => n.data.type === 'funnel' && n.data.elementType === 'sale');
    saleNodes.forEach(node => {
      totalSales += node.data.leadsOut || 0;
      totalRevenue += node.data.revenue || 0;
    });

    const roas = totalInvestment > 0 ? (totalRevenue / totalInvestment) : 0;
    const cpa = totalSales > 0 ? (totalInvestment / totalSales) : 0;
    const conversionRate = totalLeads > 0 ? ((totalSales / totalLeads) * 100) : 0;

    return {
      totalInvestment: totalInvestment.toFixed(2),
      totalLeads,
      totalSales,
      totalRevenue: totalRevenue.toFixed(2),
      roas: roas.toFixed(2),
      cpa: cpa.toFixed(2),
      conversionRate: conversionRate.toFixed(2),
    };
  };

  const results = calculateResults();
  const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
  const funnelNodes = nodes.filter(n => n.data.type === 'funnel' && n.data.elementType !== 'sale');
  const saleNodes = nodes.filter(n => n.data.type === 'funnel' && n.data.elementType === 'sale');
  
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
  const productRevenues: { [key: string]: { name: string; price: number; sales: number; revenue: number } } = {};
  saleNodes.forEach(node => {
    if (node.data.productId) {
      const sales = node.data.leadsOut || 0;
      const revenue = node.data.revenue || 0;
      
      if (!productRevenues[node.data.productId]) {
        // Find product details from the products array passed to the node
        const product = node.data.products?.find((p: any) => p.id === node.data.productId);
        productRevenues[node.data.productId] = {
          name: product?.name || 'Producto',
          price: product?.price || 0,
          sales: 0,
          revenue: 0
        };
      }
      productRevenues[node.data.productId].sales += sales;
      productRevenues[node.data.productId].revenue += revenue;
    }
  });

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
            {/* 1. Products Revenue Section - PRIMERO */}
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

            {/* 2. CAC Section - SEGUNDO */}
            <div className="bg-card rounded-lg border border-border">
              <div className="p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold">CAC (Costo por Adquisición)</span>
                  <AnimatedNumber 
                    key={`${animationKey}-cac`}
                    value={parseFloat(results.cpa)}
                    decimals={2}
                    prefix="$"
                    className="text-lg font-bold text-primary"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Inversión / Ventas Totales</p>
              </div>
            </div>

            {/* 3. ROAS Section - TERCERO */}
            <div className="bg-card rounded-lg border border-border">
              <div className="p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold">ROAS</span>
                  <AnimatedNumber 
                    key={`${animationKey}-roas-main`}
                    value={parseFloat(results.roas)}
                    decimals={2}
                    suffix="x"
                    className="text-lg font-bold text-green-500"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Retorno sobre inversión publicitaria</p>
              </div>
            </div>

            {/* 4. Gastos por dar servicio - CUARTO */}
            <div className="bg-card rounded-lg border border-border">
              <div className="p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold">Gastos por Dar Servicio</span>
                  <span className="text-lg font-bold text-orange-500">$0.00</span>
                </div>
                <p className="text-xs text-muted-foreground">Costos operativos mensuales</p>
              </div>
            </div>

            {/* 5. Facturación - QUINTO */}
            <div className="bg-card rounded-lg border border-border">
              <div className="p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold">Facturación</span>
                  <AnimatedNumber 
                    key={`${animationKey}-revenue-main`}
                    value={parseFloat(results.totalRevenue)}
                    decimals={2}
                    prefix="$"
                    className="text-lg font-bold text-green-500"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Ingresos totales generados</p>
              </div>
            </div>

            {/* 6. Ganancia Neta - SEXTO */}
            <div className="bg-card rounded-lg border border-border">
              <div className="p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold">Ganancia Neta</span>
                  <AnimatedNumber 
                    key={`${animationKey}-net-profit`}
                    value={parseFloat(results.totalRevenue) - parseFloat(results.totalInvestment)}
                    decimals={2}
                    prefix="$"
                    className="text-lg font-bold text-green-600"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Facturación - Inversión - Gastos</p>
              </div>
            </div>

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

            {/* Adspend Breakdown Section */}
            {Object.keys(adspendBySource).length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('adspend')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.adspend ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Desglose de Adspend</span>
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

            {/* Summary Section */}
            <div className="bg-card rounded-lg border border-border">
              <button
                onClick={() => toggleSection('summary')}
                className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
              >
                <div className="flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.summary ? '' : '-rotate-90'}`} />
                  <span className="font-semibold text-sm">Resumen General</span>
                </div>
              </button>
              
              {openSections.summary && (
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-2 bg-primary/5 rounded animate-scale-in">
                      <DollarSign className="h-4 w-4 text-primary" />
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Inversión Total</p>
                        <AnimatedNumber 
                          key={`${animationKey}-summary-investment`}
                          value={parseFloat(results.totalInvestment)}
                          decimals={2}
                          prefix="$"
                          className="text-lg font-bold text-primary"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 bg-secondary/5 rounded animate-scale-in">
                      <Users className="h-4 w-4 text-secondary" />
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Leads Totales</p>
                        <AnimatedNumber 
                          key={`${animationKey}-summary-leads`}
                          value={results.totalLeads}
                          className="text-lg font-bold text-secondary"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded animate-scale-in">
                      <ShoppingCart className="h-4 w-4 text-green-500" />
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Ventas Totales</p>
                        <AnimatedNumber 
                          key={`${animationKey}-summary-sales`}
                          value={results.totalSales}
                          className="text-lg font-bold text-green-500"
                        />
                      </div>
                    </div>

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
                  </div>

                  <div className="pt-2 border-t border-border space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">ROAS</span>
                      <AnimatedNumber 
                        key={`${animationKey}-roas`}
                        value={parseFloat(results.roas)}
                        decimals={2}
                        suffix="x"
                        className="font-bold text-green-500"
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">CPA (Costo por Adquisición)</span>
                      <AnimatedNumber 
                        key={`${animationKey}-cpa`}
                        value={parseFloat(results.cpa)}
                        decimals={2}
                        prefix="$"
                        className="font-bold"
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tasa de Conversión</span>
                      <AnimatedNumber 
                        key={`${animationKey}-conversion`}
                        value={parseFloat(results.conversionRate)}
                        decimals={2}
                        suffix="%"
                        className="font-bold"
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
