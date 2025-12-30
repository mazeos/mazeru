import { useState, useRef, useEffect } from 'react';
import { Input } from '../ui/input';
import { Pencil } from 'lucide-react';

interface NodeNameEditorProps {
  customName?: string;
  onSave: (name: string) => void;
  isEditing: boolean;
  onEditingChange: (editing: boolean) => void;
}

export const NodeNameEditor = ({ 
  customName, 
  onSave, 
  isEditing, 
  onEditingChange 
}: NodeNameEditorProps) => {
  const [value, setValue] = useState(customName || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    setValue(customName || '');
  }, [customName]);

  const handleSave = () => {
    onSave(value.trim());
    onEditingChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setValue(customName || '');
      onEditingChange(false);
    }
  };

  if (isEditing) {
    return (
      <div className="absolute -top-8 left-0 right-0 flex justify-center z-10">
        <Input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          onDoubleClick={(e) => e.stopPropagation()}
          placeholder="Nombre personalizado..."
          className="h-7 text-xs text-center max-w-[200px] bg-background shadow-lg"
        />
      </div>
    );
  }

  if (customName) {
    return (
      <div className="absolute -top-7 left-0 right-0 flex justify-center">
        <div className="flex items-center gap-1 bg-background/80 backdrop-blur-sm px-2 py-0.5 rounded text-xs text-muted-foreground border border-border shadow-sm">
          <span className="font-medium truncate max-w-[180px]">{customName}</span>
          <Pencil className="h-3 w-3 opacity-50" />
        </div>
      </div>
    );
  }

  return null;
};
