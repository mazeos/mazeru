import { Pencil, Eraser, MousePointer2, Trash2, Move } from 'lucide-react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';

export type DrawingTool = 'select' | 'draw' | 'erase' | 'laser' | 'move';

interface DrawingToolbarProps {
  activeTool: DrawingTool;
  onToolChange: (tool: DrawingTool) => void;
  onClear: () => void;
  isDrawingMode: boolean;
}

export const DrawingToolbar = ({ 
  activeTool, 
  onToolChange, 
  onClear,
  isDrawingMode 
}: DrawingToolbarProps) => {
  if (!isDrawingMode) return null;

  return (
    <div className="absolute top-4 right-4 z-50 bg-card border border-border rounded-lg shadow-lg p-2 flex items-center gap-2 pointer-events-auto">
      <Button
        variant={activeTool === 'move' ? 'default' : 'ghost'}
        size="icon"
        onClick={() => onToolChange('move')}
        title="Mover/Navegar (permite hacer pan en el canvas)"
      >
        <Move className="h-4 w-4" />
      </Button>

      <Separator orientation="vertical" className="h-6" />
      
      <Button
        variant={activeTool === 'draw' ? 'default' : 'ghost'}
        size="icon"
        onClick={() => onToolChange('draw')}
        title="Lápiz (dibujar)"
      >
        <Pencil className="h-4 w-4" />
      </Button>
      
      <Button
        variant={activeTool === 'erase' ? 'default' : 'ghost'}
        size="icon"
        onClick={() => onToolChange('erase')}
        title="Borrador"
      >
        <Eraser className="h-4 w-4" />
      </Button>
      
      <Button
        variant={activeTool === 'laser' ? 'default' : 'ghost'}
        size="icon"
        onClick={() => onToolChange('laser')}
        title="Láser de demostración"
      >
        <MousePointer2 className="h-4 w-4" />
      </Button>

      <Separator orientation="vertical" className="h-6" />
      
      <Button
        variant="ghost"
        size="icon"
        onClick={onClear}
        title="Limpiar dibujos"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
};
