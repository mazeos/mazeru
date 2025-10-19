import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface TaskFiltersProps {
  onClientChange: (clientId: string | null) => void;
  onSimulationChange: (simulationId: string | null) => void;
  onSearchChange: (search: string) => void;
}

export const TaskFilters = ({
  onClientChange,
  onSimulationChange,
  onSearchChange,
}: TaskFiltersProps) => {
  const [clients, setClients] = useState<{ id: string; name: string }[]>([]);
  const [simulations, setSimulations] = useState<{ id: string; name: string }[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    if (selectedClient && selectedClient !== 'all') {
      loadSimulations(selectedClient);
    } else {
      setSimulations([]);
      onSimulationChange(null);
    }
  }, [selectedClient]);

  const loadClients = async () => {
    const { data } = await supabase
      .from('clients')
      .select('id, name')
      .order('name');
    if (data) setClients(data);
  };

  const loadSimulations = async (clientId: string) => {
    const { data } = await supabase
      .from('simulations')
      .select('id, name')
      .eq('client_id', clientId)
      .order('name');
    if (data) setSimulations(data);
  };

  const handleClientChange = (value: string) => {
    setSelectedClient(value);
    onClientChange(value === 'all' ? null : value);
  };

  const handleSimulationChange = (value: string) => {
    onSimulationChange(value === 'all' ? null : value);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    onSearchChange(value);
  };

  return (
    <div className="flex flex-wrap gap-4">
      <Select value={selectedClient} onValueChange={handleClientChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Todos los clientes" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los clientes</SelectItem>
          {clients.map((client) => (
            <SelectItem key={client.id} value={client.id}>
              {client.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selectedClient !== 'all' && (
        <Select onValueChange={handleSimulationChange}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Todas las simulaciones" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las simulaciones</SelectItem>
            {simulations.map((sim) => (
              <SelectItem key={sim.id} value={sim.id}>
                {sim.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar tareas..."
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>
    </div>
  );
};
