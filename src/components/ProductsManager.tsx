import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { ProductDialog } from './ProductDialog';
import { Product } from '@/types/product';
import { Pencil, Copy, Trash2, Plus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { formatNumber } from '@/lib/utils';

interface ProductsManagerProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onProductsChange: (products: Product[]) => void;
  clientId?: string;
}

export const ProductsManager = ({ open, onClose, products, onProductsChange, clientId }: ProductsManagerProps) => {
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const { user } = useAuth();

  const fetchProducts = async () => {
    if (!clientId) return;
    
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('client_id', clientId);

      if (error) throw error;

      const mappedProducts: Product[] = data.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        priceType: p.price_type as 'one-time' | 'subscription',
        installments: p.installments || 1,
        acquisitionCost: p.acquisition_cost || 0,
        cost: p.cost,
        targetClients: p.target_clients || 0,
        targetMonths: p.target_months || 12,
        isService: p.is_service || false,
        durationMonths: p.duration_months || 0,
        implementationFee: p.implementation_fee || 0,
        implementationMonths: p.implementation_months || 0,
        hasRecurring: p.has_recurring || false,
        recurringAmount: p.recurring_amount || 0,
        recurringMonths: p.recurring_months || 0,
        client_id: p.client_id,
        user_id: p.user_id,
        created_at: p.created_at
      }));

      onProductsChange(mappedProducts);
    } catch (error: any) {
      toast.error('Error al cargar productos: ' + error.message);
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(undefined);
    setProductDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductDialogOpen(true);
  };

  const handleDuplicateProduct = async (product: Product) => {
    if (!clientId || !user) return;

    try {
      const { error } = await supabase
        .from('products')
        .insert([{
          name: `${product.name} (Copia)`,
          price: product.price,
          price_type: product.priceType,
          installments: product.installments || 1,
          acquisition_cost: product.acquisitionCost || 0,
          cost: product.cost,
          target_clients: product.targetClients || 0,
          target_months: product.targetMonths || 12,
          is_service: product.isService || false,
          duration_months: product.durationMonths || 0,
          implementation_fee: product.implementationFee || 0,
          implementation_months: product.implementationMonths || 0,
          has_recurring: product.hasRecurring || false,
          recurring_amount: product.recurringAmount || 0,
          recurring_months: product.recurringMonths || 0,
          client_id: clientId,
          user_id: user.id
        }]);

      if (error) throw error;
      toast.success('Producto duplicado');
      fetchProducts();
    } catch (error: any) {
      toast.error('Error al duplicar: ' + error.message);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;
      toast.success('Producto eliminado');
      fetchProducts();
    } catch (error: any) {
      toast.error('Error al eliminar: ' + error.message);
    }
  };

  const handleSaveProduct = async (product: Product) => {
    if (!clientId || !user) return;

    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update({
            name: product.name,
            price: product.price,
            price_type: product.priceType,
            installments: product.installments || 1,
            acquisition_cost: product.acquisitionCost || 0,
            cost: product.cost,
            target_clients: product.targetClients || 0,
            target_months: product.targetMonths || 12,
            is_service: product.isService || false,
            duration_months: product.durationMonths || 0,
            implementation_fee: product.implementationFee || 0,
            implementation_months: product.implementationMonths || 0,
            has_recurring: product.hasRecurring || false,
            recurring_amount: product.recurringAmount || 0,
            recurring_months: product.recurringMonths || 0
          })
          .eq('id', product.id);

        if (error) throw error;
        toast.success('Producto actualizado');
      } else {
        const { error } = await supabase
          .from('products')
          .insert([{
            name: product.name,
            price: product.price,
            price_type: product.priceType,
            installments: product.installments || 1,
            acquisition_cost: product.acquisitionCost || 0,
            cost: product.cost,
            target_clients: product.targetClients || 0,
            target_months: product.targetMonths || 12,
            is_service: product.isService || false,
            duration_months: product.durationMonths || 0,
            implementation_fee: product.implementationFee || 0,
            implementation_months: product.implementationMonths || 0,
            has_recurring: product.hasRecurring || false,
            recurring_amount: product.recurringAmount || 0,
            recurring_months: product.recurringMonths || 0,
            client_id: clientId,
            user_id: user.id
          }]);

        if (error) throw error;
        toast.success('Producto creado');
      }

      setProductDialogOpen(false);
      setEditingProduct(undefined);
      fetchProducts();
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold">Productos</DialogTitle>
          </DialogHeader>

          <div className="py-4">
            {products.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre del Producto</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Precio</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>
                        {product.priceType === 'one-time' ? 'Pago Único' : 'Suscripción'}
                      </TableCell>
                      <TableCell>${formatNumber(product.price, 2)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditProduct(product)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDuplicateProduct(product)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No hay productos. Agrega uno para comenzar.
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
            <Button onClick={handleAddProduct} className="gap-2">
              <Plus className="h-4 w-4" />
              Agregar Nuevo
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ProductDialog
        open={productDialogOpen}
        onClose={() => setProductDialogOpen(false)}
        onSave={handleSaveProduct}
        product={editingProduct}
      />
    </>
  );
};
