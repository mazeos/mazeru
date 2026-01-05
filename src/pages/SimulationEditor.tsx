import { useState, useEffect, useCallback } from 'react';
import dagre from 'dagre';
import { useParams, useNavigate } from 'react-router-dom';
import { FlowCanvas } from '@/components/FlowCanvas';
import { Sidebar } from '@/components/Sidebar';
import { SimulationResults } from '@/components/SimulationResults';
import { ProductsManager } from '@/components/ProductsManager';
import { Node, Edge } from 'reactflow';
import { BarChart3, Package, PanelLeftClose, PanelLeftOpen, ArrowLeft, Save, Presentation, Network, Check, Loader2, CloudOff } from 'lucide-react';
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
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [autoSaveTimeout, setAutoSaveTimeout] = useState<NodeJS.Timeout | null>(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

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
          const loadedNodes = flowData.nodes || [];
          const loadedEdges = flowData.edges || [];
          
          // Fix conditional edge labels to match current option labels
          const fixedEdges = loadedEdges.map((edge: Edge) => {
            // Check if this edge comes from a conditional node
            if (edge.sourceHandle?.startsWith('option-')) {
              const sourceNode = loadedNodes.find((n: Node) => n.id === edge.source);
              if (sourceNode?.data?.type === 'conditional') {
                const optionIndex = parseInt(edge.sourceHandle.replace('option-', ''), 10);
                const options = sourceNode.data.options || [];
                const option = options[optionIndex];
                if (option) {
                  const correctLabel = `${option.label} (${option.percentage}%)`;
                  // Update label if different
                  if (edge.label !== correctLabel) {
                    return {
                      ...edge,
                      label: correctLabel,
                    };
                  }
                }
              }
            }
            return edge;
          });
          
          setNodes(loadedNodes);
          setEdges(fixedEdges);
        }
        
        setInitialLoadComplete(true);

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
          refundRate: p.acquisition_cost || 0,
          cost: p.cost,
          churnRate: p.churn_rate || 0,
          installments: p.installments || 1,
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

  // Save functionality
  const saveSimulation = useCallback(async (nodesToSave: Node[], edgesToSave: Edge[], showToast = false) => {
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
      
      setHasUnsavedChanges(false);
      setLastSavedAt(new Date());
      
      if (showToast) {
        toast.success('Simulación guardada');
      }
    } catch (error: any) {
      toast.error('Error al guardar: ' + error.message);
    } finally {
      setSaving(false);
    }
  }, [simulationId, user]);

  // Manual save handler
  const handleManualSave = useCallback(() => {
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
      setAutoSaveTimeout(null);
    }
    saveSimulation(nodes, edges, true);
  }, [nodes, edges, saveSimulation, autoSaveTimeout]);

  // Memoized callbacks to prevent re-renders
  const handleNodesChange = useCallback((newNodes: Node[]) => {
    setNodes(newNodes);
    if (initialLoadComplete) {
      setHasUnsavedChanges(true);
    }
  }, [initialLoadComplete]);

  const handleEdgesChange = useCallback((newEdges: Edge[]) => {
    setEdges(newEdges);
    if (initialLoadComplete) {
      setHasUnsavedChanges(true);
    }
  }, [initialLoadComplete]);

  // Debounced auto-save
  useEffect(() => {
    if (!initialLoadComplete) return;
    
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }

    if (hasUnsavedChanges && (nodes.length > 0 || edges.length > 0)) {
      const timeout = setTimeout(() => {
        saveSimulation(nodes, edges);
      }, 3000); // 3 seconds debounce
      setAutoSaveTimeout(timeout);
    }

    return () => {
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
    };
  }, [nodes, edges, hasUnsavedChanges, initialLoadComplete]);

  // Keyboard shortcut for save (Ctrl+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleManualSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleManualSave]);

  const handleSimulate = (simNodes: Node[], simEdges: Edge[]) => {
    // Calculate leads flow through the funnel
    const nodeMap = new Map(simNodes.map(n => [n.id, { 
      ...n, 
      data: { 
        ...n.data, 
        leadsIn: 0, 
        leadsOut: 0, 
        leadsNotConverted: 0 
      } 
    }]));
    
    // First, calculate traffic node leads
    simNodes.forEach(node => {
      if (node.data.type === 'traffic') {
        let calculatedLeads = 0;
        
        // Calculate based on source type
        if (node.data.impressions && node.data.ctr) {
          // Ads sources (Meta Ads, Google Ads)
          calculatedLeads = Math.round((node.data.impressions * node.data.ctr) / 100);
        } else if (node.data.sourceType === 'ig-story' && node.data.views && node.data.responseRate) {
          // IG Story: views * responseRate%
          calculatedLeads = Math.round((node.data.views * node.data.responseRate) / 100);
        } else if (['ig-reel', 'ig-carousel', 'tiktok', 'youtube-short'].includes(node.data.sourceType) && node.data.comments) {
          // Comment-based sources
          calculatedLeads = node.data.comments;
        } else if (node.data.sourceType === 'youtube' && node.data.linkClicks) {
          // YouTube: link clicks
          calculatedLeads = node.data.linkClicks;
        } else if (node.data.leads) {
          // Fallback to manual leads input
          calculatedLeads = node.data.leads;
        }
        
        nodeMap.get(node.id)!.data.leads = calculatedLeads;
        nodeMap.get(node.id)!.data.leadsOut = calculatedLeads; // Also set leadsOut for traffic nodes
      }
    });

    // Calculate incoming leads for each node by summing all sources
    const calculateIncomingLeads = () => {
      simEdges.forEach(edge => {
        const sourceNode = nodeMap.get(edge.source);
        const targetNode = nodeMap.get(edge.target);
        
        if (!sourceNode || !targetNode) return;
        
        const sourceType = sourceNode.data.type;
        const targetType = targetNode.data.type;
        
        // Traffic -> Funnel or Conditional
        if (sourceType === 'traffic' && (targetType === 'funnel' || targetType === 'conditional')) {
          targetNode.data.leadsIn = (targetNode.data.leadsIn || 0) + (sourceNode.data.leads || 0);
        }
        // Funnel -> Funnel or Conditional
        else if (sourceType === 'funnel' && (targetType === 'funnel' || targetType === 'conditional')) {
          let leadsToAdd = 0;
          if (edge.sourceHandle === 'converted') {
            leadsToAdd = sourceNode.data.leadsOut || 0;
          } else if (edge.sourceHandle === 'not-converted') {
            leadsToAdd = sourceNode.data.leadsNotConverted || 0;
          } else {
            leadsToAdd = sourceNode.data.leadsOut || 0;
          }
          targetNode.data.leadsIn = (targetNode.data.leadsIn || 0) + leadsToAdd;
        }
        // Conditional -> Funnel or Conditional
        else if (sourceType === 'conditional' && (targetType === 'funnel' || targetType === 'conditional')) {
          // Get the option index from the sourceHandle (format: option-{index})
          if (edge.sourceHandle?.startsWith('option-')) {
            const optionIndex = parseInt(edge.sourceHandle.replace('option-', ''), 10);
            const options = sourceNode.data.options || [];
            const option = options[optionIndex];
            
            if (option && sourceNode.data.leadsIn > 0) {
              // For both conditionals and paths, calculate leads based on percentage
              // The difference is in validation: conditionals must sum to 100%, paths can each be 0-100%
              // But the math is the same: leads = (leadsIn * percentage) / 100
              const leadsForOption = Math.round((sourceNode.data.leadsIn * option.percentage) / 100);
              targetNode.data.leadsIn = (targetNode.data.leadsIn || 0) + leadsForOption;
            }
          }
        }
      });
    };

    // Process nodes in levels to ensure proper propagation
    const processedNodes = new Set<string>();
    let hasChanges = true;
    let iterations = 0;
    const maxIterations = 20; // Prevent infinite loops

    while (hasChanges && iterations < maxIterations) {
      hasChanges = false;
      iterations++;

      // Reset incoming leads for this iteration
      nodeMap.forEach((node) => {
        if (node.data.type === 'funnel' || node.data.type === 'conditional') {
          node.data.leadsIn = 0;
        }
      });

      // Recalculate incoming leads
      calculateIncomingLeads();

      // Process each funnel node
      nodeMap.forEach((node, nodeId) => {
        if (node.data.type === 'funnel' && node.data.leadsIn > 0) {
          const previousOut = node.data.leadsOut || 0;
          
          const conversionRate = node.data.conversionRate || 0;
          const converted = Math.round((node.data.leadsIn * conversionRate) / 100);
          const notConverted = node.data.leadsIn - converted;
          
          node.data.leadsOut = converted;
          node.data.leadsNotConverted = notConverted;

          // Calculate revenue and PIF metrics for sale nodes (sale, closer, checkout)
          if ((node.data.elementType === 'sale' || node.data.elementType === 'closer' || node.data.elementType === 'checkout') && node.data.productId) {
            const product = products.find(p => p.id === node.data.productId);
            if (product) {
              const revenue = converted * product.price;
              node.data.revenue = revenue;
              
              // PIF calculation - subscriptions always 100% cash collected, otherwise use pifPercentage or default to 100%
              const isSubscription = product.priceType === 'subscription';
              const pifPercentage = isSubscription ? 100 : (node.data.pifPercentage ?? 100);
              node.data.cashCollected = revenue * (pifPercentage / 100);
              node.data.pendingInstallments = revenue - node.data.cashCollected;
            }
          }

          // Check if values changed
          if (previousOut !== converted) {
            hasChanges = true;
          }

          processedNodes.add(nodeId);
        }
        
        // Process conditional nodes - they pass through leads based on options
        if (node.data.type === 'conditional' && node.data.leadsIn > 0) {
          // Conditional nodes don't transform leads, they just distribute them
          // The distribution happens in calculateIncomingLeads based on percentages
          processedNodes.add(nodeId);
        }
      });
    }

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
                {/* Save status indicator */}
                <div className="flex items-center gap-1.5">
                  {saving ? (
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span className="text-xs">Guardando...</span>
                    </div>
                  ) : hasUnsavedChanges ? (
                    <div className="flex items-center gap-1 text-amber-500">
                      <CloudOff className="h-3.5 w-3.5" />
                      <span className="text-xs">Sin guardar</span>
                    </div>
                  ) : lastSavedAt ? (
                    <div className="flex items-center gap-1 text-green-500">
                      <Check className="h-3.5 w-3.5" />
                      <span className="text-xs">Guardado</span>
                    </div>
                  ) : null}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {client?.name} • {simulation.description || 'Sin descripción'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleManualSave}
              disabled={saving || !hasUnsavedChanges}
              className="gap-2"
              title="Ctrl+S"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Guardar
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
              simulationId={simulationId}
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
              clientId={client?.id}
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
