import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Plus, ArrowLeft, Package, FileText, Target, Receipt } from 'lucide-react';
import { SimulationCard } from '@/components/SimulationCard';
import { SimulationDialog } from '@/components/SimulationDialog';
import { ProductsManager } from '@/components/ProductsManager';
import { GoalCard } from '@/components/GoalCard';
import { GoalDialog } from '@/components/GoalDialog';
import { FixedExpenseCard } from '@/components/FixedExpenseCard';
import { FixedExpenseDialog } from '@/components/FixedExpenseDialog';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Product } from '@/types/product';
import { Goal } from '@/types/goal';
import { FixedExpense } from '@/types/expense';

interface Simulation {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  last_simulated_at: string | null;
}

interface Client {
  id: string;
  name: string;
  description: string | null;
  industry: string | null;
}

const ClientView = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [expenses, setExpenses] = useState<FixedExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulationDialogOpen, setSimulationDialogOpen] = useState(false);
  const [productsManagerOpen, setProductsManagerOpen] = useState(false);
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | undefined>(undefined);
  const [editingExpense, setEditingExpense] = useState<FixedExpense | undefined>(undefined);

  const fetchClientData = async () => {
    if (!clientId) return;

    try {
      const [clientRes, simulationsRes, productsRes, goalsRes, expensesRes] = await Promise.all([
        supabase.from('clients').select('*').eq('id', clientId).single(),
        supabase.from('simulations').select('*').eq('client_id', clientId).order('updated_at', { ascending: false }),
        supabase.from('products').select('*').eq('client_id', clientId).order('created_at', { ascending: false }),
        supabase.from('goals').select('*').eq('client_id', clientId).order('created_at', { ascending: false }),
        supabase.from('fixed_expenses').select('*').eq('client_id', clientId).order('created_at', { ascending: false })
      ]);

      if (clientRes.error) throw clientRes.error;
      if (simulationsRes.error) throw simulationsRes.error;
      if (productsRes.error) throw productsRes.error;
      if (goalsRes.error) throw goalsRes.error;
      if (expensesRes.error) throw expensesRes.error;

      setClient(clientRes.data);
      setSimulations(simulationsRes.data);
      
      // Map DB fields to Product interface
      const mappedProducts: Product[] = productsRes.data.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        priceType: p.price_type as 'one-time' | 'subscription',
        refundRate: p.acquisition_cost || 0,
        cost: p.cost,
        churnRate: p.churn_rate || 0,
        client_id: p.client_id,
        user_id: p.user_id,
        created_at: p.created_at
      }));
      setProducts(mappedProducts);

      // Map DB fields to Goal interface
      const mappedGoals: Goal[] = goalsRes.data.map(g => ({
        id: g.id,
        client_id: g.client_id,
        product_id: g.product_id,
        upsell_product_id: g.upsell_product_id,
        upsell_conversion_rate: g.upsell_conversion_rate,
        user_id: g.user_id,
        name: g.name,
        targetAcquisitionCost: g.target_acquisition_cost,
        targetServiceCost: g.target_service_cost,
        projectionMonths: g.projection_months,
        targetClients: g.target_clients,
        calculatedLtv: g.calculated_ltv,
        calculatedCac: g.calculated_cac,
        cacLtvRatio: g.cac_ltv_ratio,
        created_at: g.created_at,
        updated_at: g.updated_at
      }));
      setGoals(mappedGoals);

      // Map DB fields to FixedExpense interface
      const mappedExpenses: FixedExpense[] = expensesRes.data.map(e => ({
        id: e.id,
        user_id: e.user_id,
        client_id: e.client_id,
        name: e.name,
        category: e.category,
        expense_type: e.expense_type,
        amount: e.amount,
        recurrence_frequency: e.recurrence_frequency,
        product_ids: e.product_ids || [],
        created_at: e.created_at,
        updated_at: e.updated_at
      }));
      setExpenses(mappedExpenses);
    } catch (error: any) {
      toast.error('Error al cargar datos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientData();
  }, [clientId]);

  const handleSaveSimulation = async (simulationData: { name: string; description: string | null }) => {
    try {
      const { error } = await supabase
        .from('simulations')
        .insert([{
          ...simulationData,
          client_id: clientId,
          user_id: (await supabase.auth.getUser()).data.user!.id
        }]);

      if (error) throw error;
      toast.success('Simulación creada');
      setSimulationDialogOpen(false);
      fetchClientData();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleDeleteSimulation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('simulations')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Simulación eliminada');
      fetchClientData();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleDuplicateSimulation = async (simulation: Simulation) => {
    try {
      const { data: originalSim, error: fetchError } = await supabase
        .from('simulations')
        .select('*')
        .eq('id', simulation.id)
        .single();

      if (fetchError) throw fetchError;

      const { error } = await supabase
        .from('simulations')
        .insert([{
          name: `${originalSim.name} (Copia)`,
          description: originalSim.description,
          flow_data: originalSim.flow_data,
          client_id: clientId,
          user_id: (await supabase.auth.getUser()).data.user!.id
        }]);

      if (error) throw error;
      toast.success('Simulación duplicada');
      fetchClientData();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleSaveGoal = async (goalData: Goal) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('No user');

      if (editingGoal) {
        // Update existing goal
        const { error } = await supabase
          .from('goals')
          .update({
            name: goalData.name,
            product_id: goalData.product_id,
            upsell_product_id: goalData.upsell_product_id,
            upsell_conversion_rate: goalData.upsell_conversion_rate,
            target_acquisition_cost: goalData.targetAcquisitionCost,
            target_service_cost: goalData.targetServiceCost,
            projection_months: goalData.projectionMonths,
            target_clients: goalData.targetClients,
            calculated_ltv: goalData.calculatedLtv,
            calculated_cac: goalData.calculatedCac,
            cac_ltv_ratio: goalData.cacLtvRatio,
          })
          .eq('id', editingGoal.id);

        if (error) throw error;
        toast.success('Meta actualizada');
      } else {
        // Create new goal
        const { error } = await supabase
          .from('goals')
          .insert([{
            client_id: clientId,
            product_id: goalData.product_id,
            upsell_product_id: goalData.upsell_product_id,
            upsell_conversion_rate: goalData.upsell_conversion_rate,
            user_id: user.id,
            name: goalData.name,
            target_acquisition_cost: goalData.targetAcquisitionCost,
            target_service_cost: goalData.targetServiceCost,
            projection_months: goalData.projectionMonths,
            target_clients: goalData.targetClients,
            calculated_ltv: goalData.calculatedLtv,
            calculated_cac: goalData.calculatedCac,
            cac_ltv_ratio: goalData.cacLtvRatio,
          }]);

        if (error) throw error;
        toast.success('Meta creada');
      }

      setGoalDialogOpen(false);
      setEditingGoal(undefined);
      fetchClientData();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Meta eliminada');
      fetchClientData();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalDialogOpen(true);
  };

  const handleSaveExpense = async (expenseData: Partial<FixedExpense>) => {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('No user');

      if (editingExpense) {
        // Update existing expense
        const { error } = await supabase
          .from('fixed_expenses')
          .update({
            name: expenseData.name,
            category: expenseData.category,
            expense_type: expenseData.expense_type,
            amount: expenseData.amount,
            recurrence_frequency: expenseData.recurrence_frequency,
            product_ids: expenseData.product_ids,
          })
          .eq('id', editingExpense.id);

        if (error) throw error;
        toast.success('Gasto actualizado');
      } else {
        // Create new expense
        const { error } = await supabase
          .from('fixed_expenses')
          .insert([{
            client_id: clientId,
            user_id: user.id,
            name: expenseData.name,
            category: expenseData.category,
            expense_type: expenseData.expense_type,
            amount: expenseData.amount,
            recurrence_frequency: expenseData.recurrence_frequency,
            product_ids: expenseData.product_ids,
          }]);

        if (error) throw error;
        toast.success('Gasto creado');
      }

      setExpenseDialogOpen(false);
      setEditingExpense(undefined);
      fetchClientData();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const { error } = await supabase
        .from('fixed_expenses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Gasto eliminado');
      fetchClientData();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleEditExpense = (expense: FixedExpense) => {
    setEditingExpense(expense);
    setExpenseDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Cliente no encontrado</h2>
          <Button onClick={() => navigate('/dashboard')}>Volver al Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-3 mb-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{client.name}</h1>
              {client.industry && (
                <p className="text-sm text-muted-foreground mt-1">{client.industry}</p>
              )}
              {client.description && (
                <p className="text-sm text-muted-foreground mt-2">{client.description}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <Tabs defaultValue="simulations" className="w-full">
          <TabsList>
            <TabsTrigger value="simulations">
              <FileText className="h-4 w-4 mr-2" />
              Simulaciones
            </TabsTrigger>
            <TabsTrigger value="products">
              <Package className="h-4 w-4 mr-2" />
              Productos ({products.length})
            </TabsTrigger>
            <TabsTrigger value="goals">
              <Target className="h-4 w-4 mr-2" />
              Metas ({goals.length})
            </TabsTrigger>
            <TabsTrigger value="expenses">
              <Receipt className="h-4 w-4 mr-2" />
              Gastos Fijos ({expenses.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="simulations" className="mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Simulaciones</h2>
              <Button onClick={() => setSimulationDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Simulación
              </Button>
            </div>

            {simulations.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-lg">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay simulaciones</h3>
                <p className="text-muted-foreground mb-4">
                  Crea tu primera simulación para este cliente
                </p>
                <Button onClick={() => setSimulationDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Crear Simulación
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {simulations.map((simulation) => (
                  <SimulationCard
                    key={simulation.id}
                    simulation={simulation}
                    onDelete={handleDeleteSimulation}
                    onDuplicate={handleDuplicateSimulation}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="products" className="mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Productos del Cliente</h2>
              <Button onClick={() => setProductsManagerOpen(true)}>
                <Package className="h-4 w-4 mr-2" />
                Gestionar Productos
              </Button>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-lg">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay productos</h3>
                <p className="text-muted-foreground mb-4">
                  Agrega productos para poder usarlos en las simulaciones
                </p>
                <Button onClick={() => setProductsManagerOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Producto
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <div key={product.id} className="p-4 border border-border rounded-lg">
                    <h3 className="font-semibold mb-2">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      ${product.price.toLocaleString()}{product.priceType === 'subscription' ? '/mes' : ''}
                    </p>
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      <span>Reembolso: {product.refundRate}%</span>
                      <span>•</span>
                      <span>Costo: ${product.cost}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="goals" className="mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Metas del Cliente</h2>
              <Button onClick={() => {
                setEditingGoal(undefined);
                setGoalDialogOpen(true);
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Meta
              </Button>
            </div>

            {goals.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-lg">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay metas</h3>
                <p className="text-muted-foreground mb-4">
                  Crea metas para hacer seguimiento al CAC/LTV y proyecciones
                </p>
                <Button onClick={() => {
                  setEditingGoal(undefined);
                  setGoalDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Meta
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {goals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    product={products.find(p => p.id === goal.product_id)}
                    onEdit={handleEditGoal}
                    onDelete={handleDeleteGoal}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="expenses" className="mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Gastos Fijos</h2>
              <Button onClick={() => {
                setEditingExpense(undefined);
                setExpenseDialogOpen(true);
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Gasto
              </Button>
            </div>

            {expenses.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-lg">
                <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay gastos fijos</h3>
                <p className="text-muted-foreground mb-4">
                  Agrega gastos fijos para hacer seguimiento de tus costos operativos
                </p>
                <Button onClick={() => {
                  setEditingExpense(undefined);
                  setExpenseDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Gasto
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {expenses.map((expense) => (
                  <FixedExpenseCard
                    key={expense.id}
                    expense={expense}
                    products={products}
                    onEdit={handleEditExpense}
                    onDelete={handleDeleteExpense}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <SimulationDialog
        open={simulationDialogOpen}
        onClose={() => setSimulationDialogOpen(false)}
        onSave={handleSaveSimulation}
      />

      <ProductsManager
        open={productsManagerOpen}
        onClose={() => setProductsManagerOpen(false)}
        products={products}
        onProductsChange={async (newProducts) => {
          setProducts(newProducts);
          fetchClientData();
        }}
        clientId={clientId!}
      />

      <GoalDialog
        open={goalDialogOpen}
        onClose={() => {
          setGoalDialogOpen(false);
          setEditingGoal(undefined);
        }}
        onSave={handleSaveGoal}
        goal={editingGoal}
        products={products}
      />

      <FixedExpenseDialog
        open={expenseDialogOpen}
        onClose={() => {
          setExpenseDialogOpen(false);
          setEditingExpense(undefined);
        }}
        onSave={handleSaveExpense}
        expense={editingExpense}
        products={products}
      />
    </div>
  );
};

export default ClientView;
