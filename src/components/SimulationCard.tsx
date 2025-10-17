import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Trash2, Copy, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Simulation {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  last_simulated_at: string | null;
}

interface SimulationCardProps {
  simulation: Simulation;
  onDelete: (id: string) => void;
  onDuplicate: (simulation: Simulation) => void;
}

export const SimulationCard = ({ simulation, onDelete, onDuplicate }: SimulationCardProps) => {
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <FileText className="h-5 w-5 text-accent" />
            </div>
            <div>
              <CardTitle className="text-lg">{simulation.name}</CardTitle>
              <CardDescription className="mt-1">
                Actualizado: {formatDate(simulation.updated_at)}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {simulation.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {simulation.description}
          </p>
        )}
        
        {simulation.last_simulated_at && (
          <p className="text-xs text-muted-foreground mb-4">
            Última simulación: {formatDate(simulation.last_simulated_at)}
          </p>
        )}

        <div className="flex gap-2">
          <Button
            variant="default"
            size="sm"
            className="flex-1"
            onClick={() => navigate(`/simulation/${simulation.id}`)}
          >
            <Play className="h-4 w-4 mr-2" />
            Abrir
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(simulation);
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar simulación?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción eliminará permanentemente la simulación "{simulation.name}".
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(simulation.id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
};
