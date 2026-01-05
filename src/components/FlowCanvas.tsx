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
import { ConditionalNode } from './nodes/ConditionalNode';
import { NodeData, ConditionalNodeData } from '@/types/flow';
import { Product } from '@/types/product';
import { DrawingToolbar, DrawingTool } from './DrawingToolbar';
import { X, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';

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
                    // Save state for undo before deleting edge
                    const undoStack = (window as any).flowUndoStack;
                    if (undoStack && typeof undoStack.save === 'function') {
                      undoStack.save();
                    }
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
  conditional: ConditionalNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

interface FlowCanvasProps {
  simulationId: string;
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
  simulationId,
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
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<FabricCanvas | null>(null);
  const laserTimeoutRef = useRef<NodeJS.Timeout>();
  const updateTimeoutRef = useRef<NodeJS.Timeout>();
  
  // Undo history stack - stores snapshots of {nodes, edges} before deletions
  const undoStackRef = useRef<Array<{ nodes: Node[]; edges: Edge[] }>>([]);
  const MAX_UNDO_HISTORY = 20;
  
  // Clipboard for copy/paste functionality
  const clipboardRef = useRef<{ nodes: Node[]; edges: Edge[] } | null>(null);
  
  // Function to save current state to undo stack
  const saveToUndoStack = useCallback(() => {
    undoStackRef.current.push({ 
      nodes: JSON.parse(JSON.stringify(nodes)), 
      edges: JSON.parse(JSON.stringify(edges)) 
    });
    // Limit stack size
    if (undoStackRef.current.length > MAX_UNDO_HISTORY) {
      undoStackRef.current.shift();
    }
  }, [nodes, edges]);
  
  // Function to undo last action
  const handleUndo = useCallback(() => {
    const lastState = undoStackRef.current.pop();
    if (lastState) {
      setNodes(lastState.nodes);
      setEdges(lastState.edges);
    }
  }, [setNodes, setEdges]);

  // Copy selected nodes to clipboard
  const handleCopy = useCallback(() => {
    const selectedNodesList = nodes.filter(node => selectedNodes.includes(node.id));
    
    if (selectedNodesList.length === 0) return;
    
    // Copy edges between selected nodes
    const selectedEdges = edges.filter(
      edge => selectedNodes.includes(edge.source) && selectedNodes.includes(edge.target)
    );
    
    clipboardRef.current = {
      nodes: JSON.parse(JSON.stringify(selectedNodesList)),
      edges: JSON.parse(JSON.stringify(selectedEdges)),
    };
    
    toast.success(`${selectedNodesList.length} elemento(s) copiado(s)`);
  }, [nodes, edges, selectedNodes]);

  // Paste nodes from clipboard
  const handlePaste = useCallback(() => {
    if (!clipboardRef.current || clipboardRef.current.nodes.length === 0) return;
    
    const { nodes: copiedNodes, edges: copiedEdges } = clipboardRef.current;
    
    // Generate new IDs and offset position
    const idMap: Record<string, string> = {};
    const offset = { x: 50, y: 50 };
    
    const newNodes = copiedNodes.map(node => {
      const newId = `${node.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      idMap[node.id] = newId;
      
      return {
        ...node,
        id: newId,
        position: {
          x: node.position.x + offset.x,
          y: node.position.y + offset.y,
        },
        selected: true,
      };
    });
    
    // Recreate edges with new IDs
    const newEdges = copiedEdges.map(edge => ({
      ...edge,
      id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      source: idMap[edge.source],
      target: idMap[edge.target],
    }));
    
    saveToUndoStack();
    
    // Deselect previous nodes and add new ones
    setNodes(nds => [
      ...nds.map(n => ({ ...n, selected: false })),
      ...newNodes,
    ]);
    setEdges(eds => [...eds, ...newEdges]);
    
    setSelectedNodes(newNodes.map(n => n.id));
    
    toast.success(`${newNodes.length} elemento(s) pegado(s)`);
  }, [setNodes, setEdges, saveToUndoStack]);

  // Duplicate selected nodes (Ctrl+D)
  const handleDuplicate = useCallback(() => {
    const selectedNodesList = nodes.filter(node => selectedNodes.includes(node.id));
    
    if (selectedNodesList.length === 0) return;
    
    // Copy edges between selected nodes
    const selectedEdges = edges.filter(
      edge => selectedNodes.includes(edge.source) && selectedNodes.includes(edge.target)
    );
    
    // Generate new IDs and offset position
    const idMap: Record<string, string> = {};
    const offset = { x: 100, y: 100 };
    
    const newNodes = selectedNodesList.map(node => {
      const newId = `${node.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      idMap[node.id] = newId;
      
      return {
        ...node,
        id: newId,
        position: {
          x: node.position.x + offset.x,
          y: node.position.y + offset.y,
        },
        selected: true,
      };
    });
    
    const newEdges = selectedEdges.map(edge => ({
      ...edge,
      id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      source: idMap[edge.source],
      target: idMap[edge.target],
    }));
    
    saveToUndoStack();
    
    // Deselect previous nodes and add new ones
    setNodes(nds => [
      ...nds.map(n => ({ ...n, selected: false })),
      ...newNodes,
    ]);
    setEdges(eds => [...eds, ...newEdges]);
    
    setSelectedNodes(newNodes.map(n => n.id));
    
    toast.success(`${newNodes.length} elemento(s) duplicado(s)`);
  }, [nodes, edges, selectedNodes, setNodes, setEdges, saveToUndoStack]);
  
  // Expose undo functions globally for CustomEdge to access
  useEffect(() => {
    (window as any).flowUndoStack = {
      save: saveToUndoStack,
      undo: handleUndo,
    };
    return () => {
      delete (window as any).flowUndoStack;
    };
  }, [saveToUndoStack, handleUndo]);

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
      const isConditional = sourceNode?.data.type === 'conditional';
      const isConverted = params.sourceHandle === 'converted';
      const isNotConverted = params.sourceHandle === 'not-converted';
      const isFollowUp = params.targetHandle === 'follow-up';

      // Get conditional option label if applicable
      let conditionalLabel = '';
      if (isConditional && params.sourceHandle?.startsWith('option-')) {
        const optionIndex = parseInt(params.sourceHandle.replace('option-', ''), 10);
        const options = (sourceNode?.data as ConditionalNodeData).options || [];
        // Use index to find option since handles are named option-0, option-1, etc.
        const option = options[optionIndex];
        if (option) {
          conditionalLabel = `${option.label} (${option.percentage}%)`;
        }
      }

      // Determine edge color
      const edgeColor = isConditional
        ? 'rgb(245, 158, 11)' // amber-500
        : isFollowUp
          ? 'rgb(168, 85, 247)'
          : isTrafficSource 
            ? 'hsl(var(--primary))' 
            : isConverted 
              ? 'rgb(34, 197, 94)' 
              : isNotConverted
                ? 'rgb(239, 68, 68)'
                : 'hsl(var(--primary))';

      // Determine edge label
      const edgeLabel = conditionalLabel || (isFollowUp ? 'Seguimiento' : isTrafficSource ? '' : isConverted ? 'Convertidos' : isNotConverted ? 'No convertidos' : '');

      const newEdge = {
        ...params,
        type: 'custom',
        animated: isFollowUp,
        style: { 
          strokeWidth: 3,
          stroke: edgeColor,
          strokeDasharray: isFollowUp ? '5,5' : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edgeColor,
          width: 20,
          height: 20,
        },
        label: edgeLabel,
        labelStyle: { 
          fill: edgeColor,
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

      // Use ReactFlow's screenToFlowPosition for accurate positioning
      const reactFlowInstance = (window as any).reactFlowInstance;
      const position = reactFlowInstance
        ? reactFlowInstance.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          })
        : { x: event.clientX - 250, y: event.clientY - 100 };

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
      const isConditionalNode = type === 'conditional';
      
      let nodeData: any;
      let nodeType: string;
      
      if (type === 'traffic') {
        nodeType = 'traffic';
        nodeData = {
          type: 'traffic',
          sourceType: subtype as any,
          label,
          simulationId,
          ...getTrafficDefaults(subtype),
        };
      } else if (isConditionalNode) {
        nodeType = 'conditional';
        const isPathsType = subtype === 'paths';
        nodeData = {
          type: 'conditional',
          conditionalType: subtype as any,
          label,
          simulationId,
          question: isPathsType ? 'Distribución' : '',
          isDistribution: isPathsType,
          options: isPathsType
            ? [
                { id: '1', label: 'Path A', percentage: 100 },
                { id: '2', label: 'Path B', percentage: 100 },
              ]
            : [
                { id: '1', label: 'Sí', percentage: 50 },
                { id: '2', label: 'No', percentage: 50 },
              ],
        } as ConditionalNodeData;
      } else if (isSalesNode) {
        nodeType = subtype;
        nodeData = {
          type: 'funnel',
          elementType: subtype as any,
          label,
          simulationId,
          conversionRate: 0,
          products,
        };
      } else {
        nodeType = 'funnel';
        nodeData = {
          type: 'funnel',
          elementType: subtype as any,
          label,
          simulationId,
          conversionRate: 0,
        };
      }
      
      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type: nodeType,
        position,
        data: nodeData,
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

  // Handle keyboard deletion, undo, copy, paste, duplicate
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isDrawingMode) return; // Don't handle when drawing
      
      // Check if user is typing in an input field
      const activeElement = document.activeElement;
      const isInputField = activeElement?.tagName === 'INPUT' || 
                          activeElement?.tagName === 'TEXTAREA' ||
                          activeElement?.getAttribute('contenteditable') === 'true';
      
      if (isInputField) return; // Don't interfere with text input
      
      // Handle Ctrl+C / Cmd+C for copy
      if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
        event.preventDefault();
        handleCopy();
        return;
      }
      
      // Handle Ctrl+V / Cmd+V for paste
      if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
        event.preventDefault();
        handlePaste();
        return;
      }
      
      // Handle Ctrl+D / Cmd+D for duplicate
      if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
        event.preventDefault();
        handleDuplicate();
        return;
      }
      
      // Handle Ctrl+Z / Cmd+Z for undo
      if ((event.ctrlKey || event.metaKey) && event.key === 'z') {
        event.preventDefault();
        handleUndo();
        return;
      }
      
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        
        // Delete selected nodes
        if (selectedNodes.length > 0) {
          // Save state before deletion for undo
          saveToUndoStack();
          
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
  }, [selectedNodes, isDrawingMode, setNodes, setEdges, saveToUndoStack, handleUndo, handleCopy, handlePaste, handleDuplicate]);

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
    // Save state before deletion for undo
    saveToUndoStack();
    
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => 
      eds.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      )
    );
  }, [setNodes, setEdges, saveToUndoStack]);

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
            className={`w-full h-full ${activeTool === 'move' ? 'pointer-events-none' : 'pointer-events-auto'}`}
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
