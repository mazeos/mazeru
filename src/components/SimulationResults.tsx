import { Node, Edge } from 'reactflow';
import { ChevronDown, DollarSign, Users, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface SimulationResultsProps {
  nodes: Node[];
  edges: Edge[];
}

export const SimulationResults = ({ nodes, edges }: SimulationResultsProps) => {
  const [openSections, setOpenSections] = useState({
    traffic: true,
    funnel: true,
    summary: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const calculateResults = () => {
    let totalInvestment = 0;
    let totalLeads = 0;
    let finalLeads = 0;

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

    // Calculate final leads by finding end nodes (nodes without outgoing edges)
    const nodesWithOutgoing = new Set(edges.map(e => e.source));
    const endNodes = nodes.filter(n => !nodesWithOutgoing.has(n.id));
    
    endNodes.forEach(node => {
      if (node.data.type === 'funnel' && node.data.leadsOut) {
        finalLeads += node.data.leadsOut;
      } else if (node.data.type === 'traffic' && node.data.leads) {
        finalLeads += node.data.leads;
      }
    });

    const cpl = totalLeads > 0 ? (totalInvestment / totalLeads).toFixed(2) : '0.00';
    const conversionRate = totalLeads > 0 ? ((finalLeads / totalLeads) * 100).toFixed(2) : '0.00';

    return {
      totalInvestment: totalInvestment.toFixed(2),
      totalLeads,
      finalLeads,
      cpl,
      conversionRate,
    };
  };

  const results = calculateResults();
  const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
  const funnelNodes = nodes.filter(n => n.data.type === 'funnel');

  return (
    <div className="h-full flex flex-col bg-muted/30">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card">
        <h2 className="text-lg font-bold">Resultados</h2>
        <p className="text-xs text-muted-foreground">Métricas de simulación</p>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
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
                  <span className="font-semibold">{node.data.leads || 0}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm pt-2 border-t border-border mt-2">
                <span className="font-semibold text-yellow-500">Total</span>
                <span className="font-bold text-yellow-500">{results.totalLeads}</span>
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
                    <span className="font-semibold">{node.data.leadsIn || 0}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-green-500">Convertidos</span>
                    <span className="font-semibold text-green-500">{node.data.leadsOut || 0}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-red-500">No convertidos</span>
                    <span className="font-semibold text-red-500">{node.data.leadsNotConverted || 0}</span>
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
                    <p className="text-lg font-bold text-primary">${results.totalInvestment}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2 bg-secondary/5 rounded">
                  <Users className="h-4 w-4 text-secondary" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Leads Iniciales</p>
                    <p className="text-lg font-bold text-secondary">{results.totalLeads}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2 bg-green-500/5 rounded">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Leads Finales</p>
                    <p className="text-lg font-bold text-green-500">{results.finalLeads}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-border space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Costo por Lead (CPL)</span>
                  <span className="font-bold">${results.cpl}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Conversión Global</span>
                  <span className="font-bold">{results.conversionRate}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
