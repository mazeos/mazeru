import { useState, useEffect, useCallback } from 'react';
import dagre from 'dagre';
import { useParams, useNavigate } from 'react-router-dom';
import { FlowCanvas } from '@/components/FlowCanvas';
import { Sidebar } from '@/components/Sidebar';
import { SimulationResults } from '@/components/SimulationResults';
import { ProductsManager } from '@/components/ProductsManager';
import { Node, Edge } from 'reactflow';
import { BarChart3, Package, PanelLeftClose, PanelLeftOpen, ArrowLeft, Save, Presentation, Network, Eraser } from 'lucide-react';
import { Product } from '@/types/product';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

const SimulationEditor = () => {
  const { simulationId } = useParams<{ simulationId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [simulationData, setSimulationData] = useState<{ nodes: Node[]; edges: Edge[] } | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsManagerOpen, setProductsManagerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [simulation, setSimulation] = useState<any>(null);
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoSaveTimeout, setAutoSaveTimeout] = useState<NodeJS.Timeout | null>(null);

  // Load simulation data
  useEffect(() => {
    const loadSimulation = async () => {
      if (!simulationId) return;

      try {
        const { data: simData, error: simError } = await supabase
          .from('simulations')
          .select('*, clients(*)')
          .eq('id', simulationId)
          .single();

        if (simError) throw simError;

        setSimulation(simData);
        setClient(simData.clients);
        
        // Load flow data
        if (simData.flow_data && typeof simData.flow_data === 'object') {
          const flowData = simData.flow_data as any;
          setNodes(flowData.nodes || []);
          setEdges(flowData.edges || []);
        }

        // Load products for this client
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .eq('client_id', simData.client_id);

        if (productsError) throw productsError;

        const mappedProducts: Product[] = productsData.map(p => ({
          id: p.id,
          name: p.name,
          price: p.price,
          priceType: p.price_type as 'one-time' | 'subscription',
          refundRate: p.refund_rate,
          cost: p.cost,
          client_id: p.client_id,
          user_id: p.user_id,
          created_at: p.created_at
        }));
        setProducts(mappedProducts);

      } catch (error: any) {
        toast.error('Error al cargar simulación: ' + error.message);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadSimulation();
  }, [simulationId, navigate]);

  // Auto-save functionality
  const saveSimulation = useCallback(async (nodesToSave: Node[], edgesToSave: Edge[]) => {
    if (!simulationId || !user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('simulations')
        .update({
          flow_data: { nodes: nodesToSave, edges: edgesToSave } as any,
          updated_at: new Date().toISOString()
        })
        .eq('id', simulationId);

      if (error) throw error;
    } catch (error: any) {
      toast.error('Error al guardar: ' + error.message);
    } finally {
      setSaving(false);
    }
  }, [simulationId, user]);

  // Memoized callbacks to prevent re-renders
  const handleNodesChange = useCallback((newNodes: Node[]) => {
    setNodes(newNodes);
  }, []);

  const handleEdgesChange = useCallback((newEdges: Edge[]) => {
    setEdges(newEdges);
  }, []);

  // Debounced auto-save
  useEffect(() => {
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }

    if (nodes.length > 0 || edges.length > 0) {
      const timeout = setTimeout(() => {
        saveSimulation(nodes, edges);
      }, 2000);
      setAutoSaveTimeout(timeout);
    }

    return () => {
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
    };
  }, [nodes, edges]);

  const handleClearExecutions = useCallback(() => {
    const clearedNodes = nodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        executionState: 'idle' as const,
        lastExecutionData: undefined,
        lastExecutionTime: undefined,
        executionCount: 0
      }
    }));
    setNodes(clearedNodes);
    toast.success('Ejecuciones limpiadas');
  }, [nodes, setNodes]);

  const handleSimulate = (simNodes: Node[], simEdges: Edge[]) => {
    // Calculate leads flow through the funnel
    const nodeMap = new Map(simNodes.map(n => [n.id, { 
      ...n, 
      data: { 
        ...n.data, 
        leadsIn: 0, 
        leadsOut: 0, 
        leadsNotConverted: 0,
        executionState: n.data.executionState || 'idle',
        lastExecutionData: n.data.lastExecutionData,
        lastExecutionTime: n.data.lastExecutionTime,
        executionCount: n.data.executionCount || 0
      } 
    }]));
    
    // First, calculate traffic node leads
    simNodes.forEach(node => {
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
        // Set incoming leads (don't accumulate, replace)
        node.data.leadsIn = incomingLeads;
        const conversionRate = node.data.conversionRate || 0;
        const converted = Math.round((incomingLeads * conversionRate) / 100);
        const notConverted = incomingLeads - converted;
        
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
        const outgoingEdges = simEdges.filter(e => e.source === nodeId);
        outgoingEdges.forEach(edge => {
          if (edge.sourceHandle === 'converted') {
            propagateLeads(edge.target, converted);
          } else if (edge.sourceHandle === 'not-converted') {
            propagateLeads(edge.target, notConverted);
          } else {
            propagateLeads(edge.target, converted);
          }
        });
      }
    };

    // Start propagation from traffic nodes
    simEdges.forEach(edge => {
      const sourceNode = nodeMap.get(edge.source);
      if (sourceNode?.data.type === 'traffic' && sourceNode.data.leads) {
        propagateLeads(edge.target, sourceNode.data.leads);
      }
    });

    const calculatedNodes = Array.from(nodeMap.values());
    
    // Update both simulationData AND the actual nodes to show results in canvas
    setSimulationData({ nodes: calculatedNodes, edges: simEdges });
    setNodes(calculatedNodes);
    
    // Update last_simulated_at
    supabase
      .from('simulations')
      .update({ last_simulated_at: new Date().toISOString() })
      .eq('id', simulationId!)
      .then();
  };

  // Auto layout function
  const handleAutoLayout = useCallback(() => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: 'LR', ranksep: 150, nodesep: 100 });

    // Add nodes to dagre
    nodes.forEach((node) => {
      dagreGraph.setNode(node.id, { width: 280, height: 240 });
    });

    // Add edges to dagre
    edges.forEach((edge) => {
      dagreGraph.setEdge(edge.source, edge.target);
    });

    // Calculate layout
    dagre.layout(dagreGraph);

    // Update node positions
    const layoutedNodes = nodes.map((node) => {
      const nodeWithPosition = dagreGraph.node(node.id);
      return {
        ...node,
        position: {
          x: nodeWithPosition.x - 140, // Center the node
          y: nodeWithPosition.y - 120,
        },
      };
    });

    setNodes(layoutedNodes);
    toast.success('Elementos organizados automáticamente');
  }, [nodes, edges]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!simulation) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Simulación no encontrada</h2>
          <Button onClick={() => navigate('/dashboard')}>Volver al Dashboard</Button>
        </div>
      </div>
    );
  }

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
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/client/${client?.id}`)}
              className="h-9 w-9"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            
            <div className="p-2 rounded-lg bg-primary/10">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">{simulation.name}</h1>
                {saving && (
                  <span className="text-xs text-muted-foreground">Guardando...</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {client?.name} • {simulation.description || 'Sin descripción'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleClearExecutions}
              className="gap-2"
            >
              <Eraser className="h-4 w-4" />
              Limpiar Ejecuciones
            </Button>

            <Button
              variant="outline"
              onClick={handleAutoLayout}
              className="gap-2"
            >
              <Network className="h-4 w-4" />
              Organizar
            </Button>

            <Button
              variant={isDrawingMode ? "default" : "outline"}
              onClick={() => setIsDrawingMode(!isDrawingMode)}
              className="gap-2"
            >
              <Presentation className="h-4 w-4" />
              {isDrawingMode ? 'Desactivar' : 'Activar'} Pizarra
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setProductsManagerOpen(true)}
              className="gap-2"
            >
              <Package className="h-4 w-4" />
              Gestionar Productos
            </Button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <FlowCanvas 
              onSimulate={handleSimulate} 
              products={products}
              initialNodes={nodes}
              initialEdges={edges}
              onNodesChange={handleNodesChange}
              onEdgesChange={handleEdgesChange}
              isDrawingMode={isDrawingMode}
              onDrawingModeChange={setIsDrawingMode}
            />
          </div>

          <div className="w-80 border-l border-border overflow-y-auto bg-card">
            <SimulationResults 
              nodes={simulationData?.nodes || []} 
              edges={simulationData?.edges || []}
              onSimulate={() => handleSimulate(nodes, edges)}
              currentNodes={nodes}
              currentEdges={edges}
            />
          </div>
        </div>
      </div>

      <ProductsManager
        open={productsManagerOpen}
        onClose={() => setProductsManagerOpen(false)}
        products={products}
        onProductsChange={async (newProducts) => {
          setProducts(newProducts);
        }}
        clientId={client?.id}
      />
    </div>
  );
};

export default SimulationEditor;
