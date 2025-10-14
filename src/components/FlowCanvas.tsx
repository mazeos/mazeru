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
} from 'reactflow';
import 'reactflow/dist/style.css';
import { TrafficNode } from './nodes/TrafficNode';
import { FunnelNode } from './nodes/FunnelNode';
import { Button } from './ui/button';
import { Play } from 'lucide-react';
import { toast } from 'sonner';
import { NodeData } from '@/types/flow';

const nodeTypes: NodeTypes = {
  traffic: TrafficNode,
  funnel: FunnelNode,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

interface FlowCanvasProps {
  onSimulate: (nodes: Node[], edges: Edge[]) => void;
}

export const FlowCanvas = ({ onSimulate }: FlowCanvasProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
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
        type,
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
          : {
              type: 'funnel',
              elementType: subtype as any,
              label,
              conversionRate: 0,
            },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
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

    onSimulate(nodes, edges);
    toast.success('Simulación completada');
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
