import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import apiClient from '../../api/apiClient';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ProductFormModal, { ProductFormData } from '../../components/admin/ProductFormModal';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';

interface Product {
  _id: string;
  name: string;
  price: number;
  discount?: number;
  stock: number;
  brand?: string;
  images?: string[];
  category?: { name: string };
  description?: string;
  sizes?: string[];
  colors?: string[];
}

const buildPayload = (data: ProductFormData) => ({
  name: data.name,
  description: data.description,
  price: data.price,
  discount: data.discount || 0,
  stock: data.stock,
  category: data.category,
  brand: data.brand || 'Clothio',
  sizes: data.sizes?.split(',').map((s) => s.trim()).filter(Boolean) || ['S', 'M', 'L'],
  colors: data.colors?.split(',').map((c) => c.trim()).filter(Boolean) || ['Black'],
  images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600'],
});

const AdminProducts = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => productService.getAll({ limit: 100 }),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll,
  });

  const saveProduct = useMutation({
    mutationFn: async (formData: ProductFormData) => {
      const payload = buildPayload(formData);
      if (editing) {
        const res = await apiClient.put(`/products/${editing._id}`, payload);
        return res.data;
      }
      const res = await apiClient.post('/products', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success(editing ? 'Product updated' : 'Product created');
      setModalOpen(false);
      setEditing(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteProduct = useMutation({
    mutationFn: productService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product deleted');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const products: Product[] = (data?.products || []).filter((p: Product) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (product: Product) => {
    setEditing(product);
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  return (
    <div>
      <AdminPageHeader
        title="Products"
        subtitle="Manage your product catalog and inventory"
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 text-white rounded-xl hover:bg-rose-600 shadow-md shadow-rose-500/30 transition"
          >
            <Plus size={18} /> Add Product
          </button>
        }
      />

      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full pl-11 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-gray-500 mb-4">No products found</p>
          <button onClick={openCreate} className="text-rose-500 hover:underline">Add your first product</button>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/80 text-left">
                  <th className="p-4 font-medium text-gray-500">Product</th>
                  <th className="p-4 font-medium text-gray-500">Category</th>
                  <th className="p-4 font-medium text-gray-500">Price</th>
                  <th className="p-4 font-medium text-gray-500">Stock</th>
                  <th className="p-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const finalPrice = p.discount
                    ? Math.round(p.price * (1 - p.discount / 100))
                    : p.price;
                  return (
                    <tr key={p._id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images?.[0] || 'https://via.placeholder.com/48'}
                            alt={p.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-medium dark:text-white">{p.name}</p>
                            <p className="text-xs text-gray-500">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600 dark:text-gray-400">{p.category?.name || '—'}</td>
                      <td className="p-4">
                        <span className="font-semibold text-rose-500">₹{finalPrice}</span>
                        {p.discount ? (
                          <span className="text-xs text-gray-400 line-through ml-2">₹{p.price}</span>
                        ) : null}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          p.stock > 10 ? 'bg-green-100 text-green-700' :
                          p.stock > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {p.stock} units
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500 rounded-lg"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Delete this product?')) deleteProduct.mutate(p._id);
                            }}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ProductFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSubmit={(data) => saveProduct.mutate(data)}
        categories={categories || []}
        loading={saveProduct.isPending}
        initial={editing ? {
          _id: editing._id,
          name: editing.name,
          description: editing.description || '',
          price: editing.price,
          discount: editing.discount,
          stock: editing.stock,
          category: (editing.category as { _id?: string })?._id || '',
          brand: editing.brand,
          sizes: editing.sizes?.join(', '),
          colors: editing.colors?.join(', '),
        } : undefined}
      />
    </div>
  );
};

export default AdminProducts;
