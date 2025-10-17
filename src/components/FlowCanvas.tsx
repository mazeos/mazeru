import { useCallback, useState } from 'react';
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
} from 'reactflow';
import 'reactflow/dist/style.css';
import { TrafficNode } from './nodes/TrafficNode';
import { FunnelNode } from './nodes/FunnelNode';
import { SaleNode } from './nodes/SaleNode';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { toast } from 'sonner';
import { NodeData } from '@/types/flow';
import { Product } from '@/types/product';

const nodeTypes: NodeTypes = {
  traffic: TrafficNode,
  funnel: FunnelNode,
  sale: SaleNode,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

interface FlowCanvasProps {
  onSimulate: (nodes: Node[], edges: Edge[]) => void;
  products: Product[];
}

export const FlowCanvas = ({ onSimulate, products }: FlowCanvasProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodes.find(n => n.id === params.source);
      const isTrafficSource = sourceNode?.data.type === 'traffic';
      const isConverted = params.sourceHandle === 'converted';
      const isNotConverted = params.sourceHandle === 'not-converted';

      const newEdge = {
        ...params,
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

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type: subtype === 'sale' ? 'sale' : type,
        position,
        data: type === 'traffic' 
          ? {
              type: 'traffic',
              sourceType: subtype as any,
              label,
              cpm: 0,
              impressions: 0,
              ctr: 0,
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

  const handleSimulate = () => {
    if (nodes.length === 0) {
      toast.error('Agrega elementos al tablero primero');
      return;
    }

    const trafficNodes = nodes.filter(n => n.data.type === 'traffic');
    const hasIncompleteTraffic = trafficNodes.some(n => {
      const data = n.data as any;
      return !data.cpm || !data.impressions || !data.ctr;
    });

    if (hasIncompleteTraffic) {
      toast.error('Completa todos los datos de tráfico antes de simular');
      return;
    }

    // Animate edges during simulation
    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        animated: true,
      }))
    );

    setTimeout(() => {
      onSimulate(nodes, edges);
      toast.success('Simulación completada');
      
      // Stop animation after simulation
      setTimeout(() => {
        setEdges((eds) =>
          eds.map((edge) => ({
            ...edge,
            animated: false,
          }))
        );
      }, 2000);
    }, 100);
  };

  return (
    <div className="relative w-full h-full">
      <div className="absolute top-4 right-4 z-10">
        <Button onClick={handleSimulate} className="gap-2">
          <Play className="h-4 w-4" />
          Simular
        </Button>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
};
