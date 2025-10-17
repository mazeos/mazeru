import { useState } from 'react';
import { FlowCanvas } from '@/components/FlowCanvas';
import { Sidebar } from '@/components/Sidebar';
import { SimulationResults } from '@/components/SimulationResults';
import { ProductsManager } from '@/components/ProductsManager';
import { Node, Edge } from 'reactflow';
import { BarChart3, Package, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Product } from '@/types/product';
import { Button } from '@/components/ui/button';

const Index = () => {
  const [simulationData, setSimulationData] = useState<{ nodes: Node[]; edges: Edge[] } | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsManagerOpen, setProductsManagerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);


  const handleSimulate = (nodes: Node[], edges: Edge[]) => {
    // Calculate leads flow through the funnel
    const nodeMap = new Map(nodes.map(n => [n.id, { ...n }]));
    
    // First, calculate traffic node leads
    nodes.forEach(node => {
      if (node.data.type === 'traffic' && node.data.impressions && node.data.ctr) {
        const leads = Math.round((node.data.impressions * node.data.ctr) / 100);
        nodeMap.get(node.id)!.data.leads = leads;
      }
    });

    // Then propagate leads through connected funnel nodes
    const propagateLeads = (nodeId: string, incomingLeads: number) => {
      const node = nodeMap.get(nodeId);
      if (!node) return;

      if (node.data.type === 'funnel') {
        node.data.leadsIn = (node.data.leadsIn || 0) + incomingLeads;
        const conversionRate = node.data.conversionRate || 0;
        const converted = Math.round((node.data.leadsIn * conversionRate) / 100);
        const notConverted = node.data.leadsIn - converted;
        
        node.data.leadsOut = converted;
        node.data.leadsNotConverted = notConverted;

        // Calculate revenue for sale nodes
        if (node.data.elementType === 'sale' && node.data.productId) {
          const product = products.find(p => p.id === node.data.productId);
          if (product) {
            node.data.revenue = converted * product.price;
          }
        }

        // Find connected nodes and propagate based on conversion
        const outgoingEdges = edges.filter(e => e.source === nodeId);
        outgoingEdges.forEach(edge => {
          if (edge.sourceHandle === 'converted') {
            propagateLeads(edge.target, converted);
          } else if (edge.sourceHandle === 'not-converted') {
            propagateLeads(edge.target, notConverted);
          } else {
            // Fallback for old connections without sourceHandle
            propagateLeads(edge.target, converted);
          }
        });
      }
    };

    // Start propagation from traffic nodes
    edges.forEach(edge => {
      const sourceNode = nodeMap.get(edge.source);
      if (sourceNode?.data.type === 'traffic' && sourceNode.data.leads) {
        propagateLeads(edge.target, sourceNode.data.leads);
      }
    });

    setSimulationData({ nodes: Array.from(nodeMap.values()), edges });
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar products={products} collapsed={sidebarCollapsed} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="h-9 w-9"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            </Button>
            
            <div className="p-2 rounded-lg bg-primary/10">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Simulador de Tráfico Digital</h1>
              <p className="text-sm text-muted-foreground">Diseña y simula tu embudo de conversión</p>
            </div>
          </div>
          
          <Button
            variant="outline"
            onClick={() => setProductsManagerOpen(true)}
            className="gap-2"
          >
            <Package className="h-4 w-4" />
            Gestionar Productos
          </Button>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <FlowCanvas onSimulate={handleSimulate} products={products} />
          </div>

          <div className="w-80 border-l border-border overflow-y-auto bg-card">
            <SimulationResults 
              nodes={simulationData?.nodes || []} 
              edges={simulationData?.edges || []}
              onSimulate={handleSimulate}
            />
          </div>
        </div>
      </div>

      <ProductsManager
        open={productsManagerOpen}
        onClose={() => setProductsManagerOpen(false)}
        products={products}
        onProductsChange={setProducts}
      />
    </div>
  );
};

export default Index;
