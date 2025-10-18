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
import { NodeData } from '@/types/flow';
import { Product } from '@/types/product';
import { DrawingToolbar, DrawingTool } from './DrawingToolbar';
import { X } from 'lucide-react';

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
        strokeWidth={20}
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
        <g transform={`translate(${labelX}, ${labelY})`}>
          <foreignObject
            width={32}
            height={32}
            x={-16}
            y={-16}
            className="overflow-visible"
            style={{ pointerEvents: 'all' }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <button
                className="w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-all hover:scale-110 active:scale-95"
                onClick={(e) => {
                  e.stopPropagation();
                  // Get the reactFlowInstance from window
                  const instance = (window as any).reactFlowInstance;
                  if (instance) {
                    instance.setEdges((edges: Edge[]) => edges.filter((edge: Edge) => edge.id !== id));
                  }
                }}
                style={{ border: '2px solid white' }}
                type="button"
              >
                <X className="w-4 h-4 text-white" strokeWidth={3} />
              </button>
            </div>
          </foreignObject>
        </g>
      )}
      {label && (
        <g transform={`translate(${labelX}, ${labelY - 30})`}>
          <rect
            x={-30}
            y={-10}
            width={60}
            height={20}
            rx={3}
            style={labelBgStyle}
          />
          <text
            style={labelStyle}
            x={0}
            y={5}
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
}

export const FlowCanvas = ({ 
  onSimulate, 
  products, 
  initialNodes: providedInitialNodes = [],
  initialEdges: providedInitialEdges = [],
  onNodesChange: onNodesChangeCallback,
  onEdgesChange: onEdgesChangeCallback,
  isDrawingMode = false,
  onDrawingModeChange
}: FlowCanvasProps) => {
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(providedInitialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(providedInitialEdges);
  const [activeTool, setActiveTool] = useState<DrawingTool>('draw');
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<FabricCanvas | null>(null);
  const laserTimeoutRef = useRef<NodeJS.Timeout>();
  const updateTimeoutRef = useRef<NodeJS.Timeout>();

  // Sync with external node updates (e.g., from simulation)
  useEffect(() => {
    setNodes(providedInitialNodes);
  }, [providedInitialNodes, setNodes]);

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

      const newEdge = {
        ...params,
        type: 'custom',
        animated: false,
        style: { 
          strokeWidth: 3,
          stroke: isTrafficSource 
            ? 'hsl(var(--primary))' 
            : isConverted 
              ? 'rgb(34, 197, 94)' 
              : isNotConverted
                ? 'rgb(239, 68, 68)'
                : 'hsl(var(--primary))'
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isTrafficSource 
            ? 'hsl(var(--primary))' 
            : isConverted 
              ? 'rgb(34, 197, 94)' 
              : isNotConverted
                ? 'rgb(239, 68, 68)'
                : 'hsl(var(--primary))',
          width: 20,
          height: 20,
        },
        label: isTrafficSource ? '' : isConverted ? 'Convertidos' : isNotConverted ? 'No convertidos' : '',
        labelStyle: isTrafficSource ? {} : { 
          fill: isConverted ? 'rgb(34, 197, 94)' : isNotConverted ? 'rgb(239, 68, 68)' : 'hsl(var(--primary))',
          fontWeight: 600,
          fontSize: 12,
        },
        labelBgStyle: isTrafficSource ? {} : {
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

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type: subtype === 'sale' ? 'sale' : type,
        position,
        data: type === 'traffic' 
          ? {
              type: 'traffic',
              sourceType: subtype as any,
              label,
              ...getTrafficDefaults(subtype),
            }
          : subtype === 'sale'
            ? {
                type: 'funnel',
                elementType: 'sale' as any,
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

  return (
    <div className="relative w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChangeInternal}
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
        onInit={(instance) => {
          // Store instance globally for edge deletion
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
