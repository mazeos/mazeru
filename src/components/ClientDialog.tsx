import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface Client {
  id?: string;
  name: string;
  description: string | null;
  industry: string | null;
}

interface ClientDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (client: Omit<Client, 'id'>) => void;
  client?: Client | null;
}

export const ClientDialog = ({ open, onClose, onSave, client }: ClientDialogProps) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    industry: ''
  });

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name,
        description: client.description || '',
        industry: client.industry || ''
      });
    } else {
      setFormData({
        name: '',
        description: '',
        industry: ''
      });
    }
  }, [client, open]);

  const handleSave = () => {
    if (!formData.name.trim()) {
      return;
    }

    onSave({
      name: formData.name,
      description: formData.description || null,
      industry: formData.industry || null
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{client ? 'Editar Cliente' : 'Nuevo Cliente'}</DialogTitle>
          <DialogDescription>
            {client ? 'Actualiza la información del cliente' : 'Crea un nuevo cliente para gestionar sus simulaciones'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Empresa ABC"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="industry">Industria</Label>
            <Input
              id="industry"
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              placeholder="Ej: Tecnología, Retail, etc."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe el cliente..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!formData.name.trim()}>
            {client ? 'Guardar Cambios' : 'Crear Cliente'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
