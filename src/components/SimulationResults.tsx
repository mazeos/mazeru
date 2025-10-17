import { Node, Edge } from 'reactflow';
import { ChevronDown, DollarSign, Users, TrendingUp, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { formatNumber } from '@/lib/utils';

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

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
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
                <div className="p-3 space-y-2 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">Leads Generados</p>
                  {trafficNodes.map(node => (
                    <div key={node.id} className="flex justify-between text-sm py-1">
                      <span className="text-muted-foreground">{node.data.label}</span>
                      <span className="font-semibold">{formatNumber(node.data.leads || 0)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-2 border-t border-border mt-2">
                    <span className="font-semibold text-yellow-500">Total</span>
                    <span className="font-bold text-yellow-500">{formatNumber(results.totalLeads)}</span>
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

            {/* Products Revenue Section */}
            {saleNodes.length > 0 && Object.keys(productRevenues).length > 0 && (
              <div className="bg-card rounded-lg border border-border">
                <button
                  onClick={() => toggleSection('products')}
                  className="w-full p-3 flex items-center justify-between hover:bg-muted/50 transition-colors rounded-t-lg"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.products ? '' : '-rotate-90'}`} />
                    <span className="font-semibold text-sm">Productos</span>
                  </div>
                  <span className="text-xs bg-green-500/10 text-green-500 px-2 py-1 rounded">
                    {Object.keys(productRevenues).length}
                  </span>
                </button>
                
                {openSections.products && (
                  <div className="p-3 space-y-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Facturación Mensual</p>
                    {Object.entries(productRevenues).map(([id, data]) => (
                      <div key={id} className="space-y-1 pb-2 border-b border-border/50 last:border-0">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm">{data.name}</span>
                          <span className="font-bold text-green-500">${formatNumber(data.revenue, 2)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{formatNumber(data.sales)} ventas × ${formatNumber(data.price, 2)}</span>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm pt-2 border-t border-border">
                      <span className="font-semibold text-yellow-500">Total</span>
                      <span className="font-bold text-yellow-500">${formatNumber(parseFloat(results.totalRevenue), 2)}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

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
                    {Object.entries(adspendBySource).map(([id, data]) => (
                      <div key={id} className="space-y-1 pb-2 border-b border-border/50 last:border-0">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm">{data.label}</span>
                          <span className="font-bold text-primary">${formatNumber(data.investment, 2)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>CPM: ${formatNumber(data.cpm, 2)}</span>
                          <span>{formatNumber(data.impressions)} impresiones</span>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm pt-2 border-t border-border">
                      <span className="font-semibold text-yellow-500">Total Adspend</span>
                      <span className="font-bold text-yellow-500">${formatNumber(parseFloat(results.totalInvestment), 2)}</span>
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
                    <div className="flex items-center gap-2 p-2 bg-primary/5 rounded">
                      <DollarSign className="h-4 w-4 text-primary" />
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Inversión Total</p>
                        <p className="text-lg font-bold text-primary">${formatNumber(parseFloat(results.totalInvestment), 2)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 bg-secondary/5 rounded">
                      <Users className="h-4 w-4 text-secondary" />
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Leads Totales</p>
                        <p className="text-lg font-bold text-secondary">{formatNumber(results.totalLeads)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded">
                      <ShoppingCart className="h-4 w-4 text-green-500" />
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Ventas Totales</p>
                        <p className="text-lg font-bold text-green-500">{formatNumber(results.totalSales)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Facturación Total</p>
                        <p className="text-lg font-bold text-green-500">${formatNumber(parseFloat(results.totalRevenue), 2)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">ROAS</span>
                      <span className="font-bold text-green-500">{formatNumber(parseFloat(results.roas), 2)}x</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">CPA (Costo por Adquisición)</span>
                      <span className="font-bold">${formatNumber(parseFloat(results.cpa), 2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tasa de Conversión</span>
                      <span className="font-bold">{formatNumber(parseFloat(results.conversionRate), 2)}%</span>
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
          onClick={onSimulate} 
          className="w-full gap-2"
          size="lg"
          disabled={!hasData}
        >
          <Play className="h-5 w-5" />
          Simular
        </Button>
      </div>
    </div>
  );
};
