import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { ConditionalOption } from '@/types/flow';

interface ConditionalConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: string;
  options: ConditionalOption[];
  onSave: (question: string, options: ConditionalOption[]) => void;
  isDistribution?: boolean; // true for Paths (each 0-100%), false for conditionals (must sum 100%)
}

export const ConditionalConfigDialog = ({
  open,
  onOpenChange,
  question: initialQuestion,
  options: initialOptions,
  onSave,
  isDistribution = false,
}: ConditionalConfigDialogProps) => {
  const defaultOptions = isDistribution
    ? [
        { id: '1', label: 'Path A', percentage: 100 },
        { id: '2', label: 'Path B', percentage: 100 },
      ]
    : [
        { id: '1', label: 'Sí', percentage: 50 },
        { id: '2', label: 'No', percentage: 50 },
      ];
  
  const [question, setQuestion] = useState(initialQuestion || '');
  const [options, setOptions] = useState<ConditionalOption[]>(
    initialOptions?.length >= 2 
      ? initialOptions 
      : defaultOptions
  );

  useEffect(() => {
    if (open) {
      setQuestion(initialQuestion || '');
      setOptions(
        initialOptions?.length >= 2 
          ? initialOptions 
          : defaultOptions
      );
    }
  }, [open, initialQuestion, initialOptions]);

  const totalPercentage = options.reduce((sum, opt) => sum + opt.percentage, 0);
  
  // For distribution (Paths): each option must be 0-100%
  // For conditionals: total must sum to 100%
  const isValid = isDistribution
    ? options.length >= 2 && options.every(opt => opt.percentage >= 0 && opt.percentage <= 100)
    : Math.abs(totalPercentage - 100) < 0.01 && options.length >= 2;

  const handleAddOption = () => {
    // No limit on number of options - allow unlimited paths
    const newOption: ConditionalOption = {
      id: Date.now().toString(),
      label: isDistribution ? `Path ${String.fromCharCode(65 + options.length)}` : `Opción ${options.length + 1}`,
      percentage: isDistribution ? 100 : 0,
    };
    setOptions([...options, newOption]);
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions(options.filter(opt => opt.id !== id));
  };

  const handleOptionChange = (id: string, field: 'label' | 'percentage', value: string | number) => {
    setOptions(options.map(opt => {
      if (opt.id === id) {
        return {
          ...opt,
          [field]: field === 'percentage' ? Math.max(0, Math.min(100, Number(value))) : value,
        };
      }
      return opt;
    }));
  };

  const handleDistributeEvenly = () => {
    const evenPercentage = Math.floor(100 / options.length);
    const remainder = 100 - (evenPercentage * options.length);
    
    setOptions(options.map((opt, index) => ({
      ...opt,
      percentage: evenPercentage + (index === 0 ? remainder : 0),
    })));
  };

  const handleSave = () => {
    if (!isValid) return;
    onSave(question, options);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isDistribution ? 'Configurar Paths' : 'Configurar Condicional'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Question/Description Input */}
          <div className="space-y-2">
            <Label htmlFor="question">
              {isDistribution ? 'Descripción del Path (opcional)' : 'Pregunta o Criterio'}
            </Label>
            <Input
              id="question"
              placeholder={isDistribution ? 'Ej: Distribución de canales' : 'Ej: ¿Tiene presupuesto disponible?'}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </div>

          {/* Options */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{isDistribution ? 'Caminos de Distribución' : 'Opciones de Respuesta'}</Label>
              {!isDistribution && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleDistributeEvenly}
                  className="text-xs h-7"
                >
                  Distribuir igual
                </Button>
              )}
            </div>

            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-2">
                  <Input
                    placeholder={`Opción ${index + 1}`}
                    value={option.label}
                    onChange={(e) => handleOptionChange(option.id, 'label', e.target.value)}
                    className="flex-1"
                  />
                  <div className="relative w-20">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={option.percentage}
                      onChange={(e) => handleOptionChange(option.id, 'percentage', e.target.value)}
                      className="pr-6 text-right"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">%</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 shrink-0"
                    onClick={() => handleRemoveOption(option.id)}
                    disabled={options.length <= 2}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add Option Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddOption}
              disabled={options.length >= 6}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Agregar Opción
            </Button>
          </div>

          {/* Validation Message */}
          <div className={`flex items-center gap-2 p-2 rounded-md ${
            isValid ? 'bg-green-500/10 text-green-600' : 'bg-destructive/10 text-destructive'
          }`}>
            {!isValid && <AlertCircle className="h-4 w-4" />}
            <span className="text-sm">
              {isDistribution ? (
                isValid 
                  ? '✓ Cada path tiene un porcentaje válido (0-100%)' 
                  : 'Cada path debe tener un porcentaje entre 0% y 100%'
              ) : (
                isValid 
                  ? '✓ Los porcentajes suman 100%' 
                  : `Los porcentajes deben sumar 100% (actual: ${totalPercentage.toFixed(1)}%)`
              )}
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!isValid}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
