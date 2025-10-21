import { useState } from 'react';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface ProductsListProps {
  products: Product[];
  onProductsChange: (products: Product[]) => void;
  clientId?: string;
}

export const ProductsList = ({ products, onProductsChange, clientId }: ProductsListProps) => {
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
        refundRate: p.acquisition_cost || 0,
        cost: p.cost,
        churnRate: p.churn_rate || 0,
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
          acquisition_cost: product.refundRate,
          cost: product.cost,
          churn_rate: product.churnRate,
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
            acquisition_cost: product.refundRate,
            cost: product.cost,
            churn_rate: product.churnRate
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
            acquisition_cost: product.refundRate,
            cost: product.cost,
            churn_rate: product.churnRate,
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
    <div className="px-6 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-2">Productos</h2>
          <p className="text-muted-foreground">
            Gestiona los productos y servicios que ofreces a tus clientes
          </p>
        </div>
        <Button onClick={handleAddProduct} className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar Producto
        </Button>
      </div>

      {products.length > 0 ? (
        <Card>
          <CardContent className="p-0">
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
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No hay productos. Agrega uno para comenzar.
            </p>
            <Button onClick={handleAddProduct} className="gap-2">
              <Plus className="h-4 w-4" />
              Agregar Primer Producto
            </Button>
          </CardContent>
        </Card>
      )}

      <ProductDialog
        open={productDialogOpen}
        onClose={() => setProductDialogOpen(false)}
        onSave={handleSaveProduct}
        product={editingProduct}
      />
    </div>
  );
};
