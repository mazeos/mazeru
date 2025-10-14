import { Card } from './ui/card';
import { Node, Edge } from 'reactflow';
import { TrendingUp, Users, DollarSign } from 'lucide-react';

interface SimulationResultsProps {
  nodes: Node[];
  edges: Edge[];
}

export const SimulationResults = ({ nodes, edges }: SimulationResultsProps) => {
  const calculateResults = () => {
    let totalInvestment = 0;
    let totalLeads = 0;
    let finalLeads = 0;

    const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
    
    trafficNodes.forEach(node => {
      const data = node.data;
      if (data.cpm && data.impressions) {
        totalInvestment += (data.impressions * data.cpm) / 1000;
      }
      if (data.impressions && data.ctr) {
        totalLeads += Math.round((data.impressions * data.ctr) / 100);
      }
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

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold">Resultados de Simulación</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/10">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Inversión Total</p>
              <p className="text-2xl font-bold">${results.totalInvestment}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-secondary/10">
              <Users className="h-6 w-6 text-secondary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Leads Generados</p>
              <p className="text-2xl font-bold">{results.totalLeads}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-accent/10">
              <TrendingUp className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Leads Finales</p>
              <p className="text-2xl font-bold">{results.finalLeads}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Costo por Lead (CPL)</p>
            <p className="text-xl font-semibold">${results.cpl}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Tasa de Conversión Global</p>
            <p className="text-xl font-semibold">{results.conversionRate}%</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
