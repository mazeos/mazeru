import { useCallback, useState, useEffect, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node,
  NodeTypes,
  MarkerType,
  EdgeProps,
  getBezierPath,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Canvas as FabricCanvas, PencilBrush } from 'fabric';
import { TrafficNode } from './nodes/TrafficNode';
import { FunnelNode } from './nodes/FunnelNode';
import { SaleNode } from './nodes/SaleNode';
import { SalesNode } from './nodes/SalesNode';
import { ExpenseNode } from './nodes/ExpenseNode';
import { NodeData } from '@/types/flow';
import { Product } from '@/types/product';
import { FixedExpense } from '@/types/expense';
import { DrawingToolbar, DrawingTool } from './DrawingToolbar';
import { X, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { supabase } from '@/integrations/supabase/client';

// Custom Edge Component with Delete Button
const CustomEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  label,
  labelStyle,
  labelBgStyle,
}: EdgeProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      {/* Invisible wider path for easier hover detection */}
      <path
        d={edgePath}
        fill="none"
        strokeWidth={30}
        stroke="transparent"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ cursor: 'pointer' }}
      />
      {/* Visible edge path */}
      <path
        id={id}
        style={style}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      {isHovered && (
        <g 
          transform={`translate(${labelX}, ${labelY})`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <foreignObject
            width={40}
            height={40}
            x={-20}
            y={-20}
            className="overflow-visible"
            style={{ pointerEvents: 'all' }}
          >
            <div 
              className="w-full h-full flex items-center justify-center"
              onMouseEnter={() => setIsHovered(true)}
            >
              <button
                className="w-10 h-10 bg-destructive hover:bg-destructive/90 rounded-full flex items-center justify-center shadow-xl cursor-pointer transition-all hover:scale-110 active:scale-95 border-2 border-background"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  const instance = (window as any).reactFlowInstance;
                  if (instance) {
                    instance.setEdges((edges: Edge[]) => edges.filter((edge: Edge) => edge.id !== id));
                  }
                }}
                type="button"
              >
                <Trash2 className="w-5 h-5 text-destructive-foreground" strokeWidth={2.5} />
              </button>
            </div>
          </foreignObject>
        </g>
      )}
      {label && (
        <g transform={`translate(${labelX}, ${labelY - 35})`}>
          <rect
            x={-35}
            y={-12}
            width={70}
            height={24}
            rx={4}
            style={labelBgStyle}
          />
          <text
            style={labelStyle}
            x={0}
            y={6}
            textAnchor="middle"
          >
            {label}
          </text>
        </g>
      )}
    </>
  );
};

const nodeTypes: NodeTypes = {
  traffic: TrafficNode,
  funnel: FunnelNode,
  sale: SaleNode,
  closer: SalesNode,
  checkout: SalesNode,
  expense: ExpenseNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

interface FlowCanvasProps {
  onSimulate: (nodes: Node[], edges: Edge[]) => void;
  products: Product[];
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  isDrawingMode?: boolean;
  onDrawingModeChange?: (mode: boolean) => void;
  clientId?: string;
}

export const FlowCanvas = ({ 
  onSimulate, 
  products, 
  initialNodes: providedInitialNodes = [],
  initialEdges: providedInitialEdges = [],
  onNodesChange: onNodesChangeCallback,
  onEdgesChange: onEdgesChangeCallback,
  isDrawingMode = false,
  onDrawingModeChange,
  clientId
}: FlowCanvasProps) => {
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(providedInitialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(providedInitialEdges);
  const [activeTool, setActiveTool] = useState<DrawingTool>('draw');
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([]);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<FabricCanvas | null>(null);
  const laserTimeoutRef = useRef<NodeJS.Timeout>();
  const updateTimeoutRef = useRef<NodeJS.Timeout>();

  // Load fixed expenses and create expense node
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

        // Calculate monthly fixed expenses
        let totalMonthly = 0;
        mappedExpenses.forEach(expense => {
          if (expense.expense_type === 'one_time') return;
          
          let monthlyAmount = expense.amount;
          if (expense.recurrence_frequency === 'quarterly') {
            monthlyAmount = expense.amount / 3;
          } else if (expense.recurrence_frequency === 'semi_annual') {
            monthlyAmount = expense.amount / 6;
          } else if (expense.recurrence_frequency === 'annual') {
            monthlyAmount = expense.amount / 12;
          }
          
          totalMonthly += monthlyAmount;
        });

        // Check if expense node already exists
        const expenseNodeExists = providedInitialNodes.some(n => n.type === 'expense');
        
        if (!expenseNodeExists && mappedExpenses.length > 0) {
          // Create expense node at a visible position
          const expenseNode: Node = {
            id: 'expense-fixed',
            type: 'expense',
            position: { x: 100, y: 500 },
            data: {
              type: 'expense',
              label: 'Costos Fijos Mensuales',
              monthlyAmount: totalMonthly,
              expenseCount: mappedExpenses.length,
            },
          };

          setNodes((nds) => {
            // Only add if not already present
            if (!nds.some(n => n.id === 'expense-fixed')) {
              return [...nds, expenseNode];
            }
            return nds;
          });
        } else if (expenseNodeExists) {
          // Update existing expense node with new data
          setNodes((nds) =>
            nds.map(node => 
              node.type === 'expense'
                ? {
                    ...node,
                    data: {
                      ...node.data,
                      monthlyAmount: totalMonthly,
                      expenseCount: mappedExpenses.length,
                    }
                  }
                : node
            )
          );
        }
      }
    };

    loadFixedExpenses();
  }, [clientId, providedInitialNodes]);

  // Sync with external node updates (e.g., from simulation)
  useEffect(() => {
    // Inject products into sales nodes (sale, closer, checkout)
    const nodesWithProducts = providedInitialNodes.map(node => {
      if (node.type === 'sale' || node.type === 'closer' || node.type === 'checkout') {
        return {
          ...node,
          data: {
            ...node.data,
            products,
          },
        };
      }
      return node;
    });
    setNodes(nodesWithProducts);
  }, [providedInitialNodes, products, setNodes]);

  useEffect(() => {
    setEdges(providedInitialEdges);
  }, [providedInitialEdges, setEdges]);

  // Initialize Fabric canvas for drawing
  useEffect(() => {
    if (!isDrawingMode) {
      // Clean up fabric canvas when drawing mode is disabled
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
      return;
    }

    if (!drawingCanvasRef.current) return;

    const container = drawingCanvasRef.current.parentElement;
    if (!container) return;

    // Prevent double initialization
    if (fabricCanvasRef.current) return;

    const fabricCanvas = new FabricCanvas(drawingCanvasRef.current, {
      width: container.clientWidth,
      height: container.clientHeight,
      isDrawingMode: true,
      selection: false,
    });

    const brush = new PencilBrush(fabricCanvas);
    brush.color = 'hsl(var(--primary))';
    brush.width = 3;
    fabricCanvas.freeDrawingBrush = brush;

    fabricCanvasRef.current = fabricCanvas;

    return () => {
      if (fabricCanvasRef.current) {
        try {
          fabricCanvasRef.current.dispose();
        } catch (e) {
          console.warn('Error disposing fabric canvas:', e);
        }
        fabricCanvasRef.current = null;
      }
    };
  }, [isDrawingMode]);

  // Handle tool changes
  useEffect(() => {
    if (!fabricCanvasRef.current) return;
    const canvas = fabricCanvasRef.current;

    if (activeTool === 'draw') {
      canvas.isDrawingMode = true;
      const brush = new PencilBrush(canvas);
      brush.color = 'rgba(0, 0, 0, 0.8)'; // Negro semi-transparente para visualizar
      brush.width = 3;
      canvas.freeDrawingBrush = brush;
    } else if (activeTool === 'erase') {
      canvas.isDrawingMode = true;
      const eraser = new PencilBrush(canvas);
      eraser.width = 20;
      eraser.color = 'rgba(255, 255, 255, 1)'; // Blanco opaco
      canvas.freeDrawingBrush = eraser;
      
      // Listen to path creation to set eraser mode
      const handleEraserPath = (e: any) => {
        const path = e.path;
        if (path) {
          // Configurar para borrar completamente
          path.set({
            globalCompositeOperation: 'destination-out',
            stroke: 'rgba(0, 0, 0, 1)', // Negro completamente opaco
            strokeWidth: 20,
            opacity: 1
          });
          canvas.renderAll();
        }
      };
      
      canvas.on('path:created', handleEraserPath);
      
      return () => {
        canvas.off('path:created', handleEraserPath);
      };
    } else if (activeTool === 'laser') {
      canvas.isDrawingMode = true;
      const laserBrush = new PencilBrush(canvas);
      laserBrush.color = 'rgba(255, 0, 0, 0.8)';
      laserBrush.width = 4;
      canvas.freeDrawingBrush = laserBrush;

      // Listen to path creation to auto-fade laser strokes
      const handlePathCreated = (e: any) => {
        const path = e.path;
        if (path) {
          // Fade out and remove after a short delay
          setTimeout(() => {
            let opacity = 0.8;
            const fadeInterval = setInterval(() => {
              opacity -= 0.1;
              if (opacity <= 0) {
                clearInterval(fadeInterval);
                canvas.remove(path);
                canvas.renderAll();
              } else {
                path.set({ opacity });
                canvas.renderAll();
              }
            }, 50);
          }, 100);
        }
      };

      canvas.on('path:created', handlePathCreated);

      return () => {
        canvas.off('path:created', handlePathCreated);
      };
    }
  }, [activeTool]);

  // Update parent when nodes/edges change - debounce to avoid rapid updates
  useEffect(() => {
    if (onNodesChangeCallback) {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
      updateTimeoutRef.current = setTimeout(() => {
        onNodesChangeCallback(nodes);
      }, 100);
    }
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, [nodes, onNodesChangeCallback]);

  useEffect(() => {
    if (onEdgesChangeCallback) {
      onEdgesChangeCallback(edges);
    }
  }, [edges, onEdgesChangeCallback]);

  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodes.find(n => n.id === params.source);
      const isTrafficSource = sourceNode?.data.type === 'traffic';
      const isConverted = params.sourceHandle === 'converted';
      const isNotConverted = params.sourceHandle === 'not-converted';
      const isFollowUp = params.targetHandle === 'follow-up';

      const newEdge = {
        ...params,
        type: 'custom',
        animated: isFollowUp,
        style: { 
          strokeWidth: 3,
          stroke: isFollowUp
            ? 'rgb(168, 85, 247)'
            : isTrafficSource 
              ? 'hsl(var(--primary))' 
              : isConverted 
                ? 'rgb(34, 197, 94)' 
                : isNotConverted
                  ? 'rgb(239, 68, 68)'
                  : 'hsl(var(--primary))',
          strokeDasharray: isFollowUp ? '5,5' : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isFollowUp
            ? 'rgb(168, 85, 247)'
            : isTrafficSource 
              ? 'hsl(var(--primary))' 
              : isConverted 
                ? 'rgb(34, 197, 94)' 
                : isNotConverted
                  ? 'rgb(239, 68, 68)'
                  : 'hsl(var(--primary))',
          width: 20,
          height: 20,
        },
        label: isFollowUp ? 'Seguimiento' : isTrafficSource ? '' : isConverted ? 'Convertidos' : isNotConverted ? 'No convertidos' : '',
        labelStyle: { 
          fill: isFollowUp 
            ? 'rgb(168, 85, 247)'
            : isConverted 
              ? 'rgb(34, 197, 94)' 
              : isNotConverted 
                ? 'rgb(239, 68, 68)' 
                : 'hsl(var(--primary))',
          fontWeight: 600,
          fontSize: 12,
        },
        labelBgStyle: {
          fill: 'hsl(var(--background))',
          fillOpacity: 0.9,
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges, nodes]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const subtype = event.dataTransfer.getData('subtype');
      const label = event.dataTransfer.getData('label');

      if (!type) return;

      const position = {
        x: event.clientX - 250,
        y: event.clientY - 100,
      };

      // Get default values based on traffic source type
      const getTrafficDefaults = (sourceType: string) => {
        const adsDefaults = {
          cpm: 5,
          impressions: 10000,
          ctr: 2,
        };
        
        const organicDefaults = {
          leads: 500,
        };
        
        return (sourceType === 'meta-ads' || sourceType === 'google-ads') 
          ? adsDefaults 
          : organicDefaults;
      };

      const isSalesNode = subtype === 'sale' || subtype === 'closer' || subtype === 'checkout';
      
      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type: isSalesNode ? subtype : type,
        position,
        data: type === 'traffic' 
          ? {
              type: 'traffic',
              sourceType: subtype as any,
              label,
              ...getTrafficDefaults(subtype),
            }
          : isSalesNode
            ? {
                type: 'funnel',
                elementType: subtype as any,
                label,
                conversionRate: 0,
                products,
              }
            : {
                type: 'funnel',
                elementType: subtype as any,
                label,
                conversionRate: 0,
              },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes, products]
  );

  const handleClearDrawing = () => {
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.clear();
    }
  };

  // Handle keyboard deletion
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isDrawingMode) return; // Don't delete when drawing
      
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        
        // Delete selected nodes
        if (selectedNodes.length > 0) {
          setNodes((nds) => nds.filter((node) => !selectedNodes.includes(node.id)));
          setEdges((eds) => 
            eds.filter(
              (edge) => 
                !selectedNodes.includes(edge.source) && 
                !selectedNodes.includes(edge.target)
            )
          );
          setSelectedNodes([]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodes, isDrawingMode, setNodes, setEdges]);

  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChangeInternal(changes);
      
      // Track selected nodes
      const selectedNodeIds = nodes
        .filter((node) => node.selected)
        .map((node) => node.id);
      setSelectedNodes(selectedNodeIds);
    },
    [onNodesChangeInternal, nodes]
  );

  const handleDeleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => 
      eds.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      )
    );
  }, [setNodes, setEdges]);

  return (
    <div className="relative w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChangeInternal}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        panOnScroll={!isDrawingMode}
        panOnDrag={[1, 2]}
        zoomOnScroll
        zoomOnPinch
        minZoom={0.1}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        selectionOnDrag
        selectionKeyCode={null}
        multiSelectionKeyCode="Shift"
        deleteKeyCode={null}
        onInit={(instance) => {
          (window as any).reactFlowInstance = instance;
        }}
      >
        <Background gap={20} size={2} />
        <Controls />
        <MiniMap />
      </ReactFlow>
      
      
      {/* Drawing layer - use key to force remount */}
      {isDrawingMode && (
        <div key="drawing-layer" className="absolute inset-0 z-10 pointer-events-none">
          <canvas
            ref={drawingCanvasRef}
            className="w-full h-full pointer-events-auto"
          />
          <DrawingToolbar
            activeTool={activeTool}
            onToolChange={setActiveTool}
            onClear={handleClearDrawing}
            isDrawingMode={isDrawingMode}
          />
        </div>
      )}
    </div>
  );
};
