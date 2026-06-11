import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { rentalService } from '../../services/rentalService';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import toast from 'react-hot-toast';

interface RentalProduct {
  _id: string;
  name: string;
  category: string;
  pricePerDay: number;
  stock: number;
  minDays: number;
  maxDays: number;
  isActive: boolean;
  isFeatured: boolean;
  description?: string;
  brand?: string;
  sizes?: string[];
  colors?: string[];
}

const emptyForm = {
  name: '',
  description: '',
  category: 'dress',
  brand: '',
  pricePerDay: 500,
  stock: 1,
  minDays: 4,
  maxDays: 8,
  sizes: 'S,M,L,XL',
  colors: 'Red,Black,Blue',
  isActive: true,
  isFeatured: false,
};

const AdminRentalProducts = () => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: products, isLoading } = useQuery({
    queryKey: ['rental-products'],
    queryFn: rentalService.getProducts,
  });

  const saveProduct = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name,
        description: form.description,
        category: form.category,
        brand: form.brand,
        pricePerDay: Number(form.pricePerDay),
        stock: Number(form.stock),
        minDays: Number(form.minDays),
        maxDays: Number(form.maxDays),
        sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
        colors: form.colors.split(',').map((c) => c.trim()).filter(Boolean),
        isActive: form.isActive,
        isFeatured: form.isFeatured,
      };
      if (editingId) return rentalService.updateProduct(editingId, payload);
      return rentalService.createProduct(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rental-products'] });
      toast.success(editingId ? 'Product updated' : 'Product created');
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteProduct = useMutation({
    mutationFn: rentalService.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rental-products'] });
      toast.success('Product deleted');
    },
  });

  const openEdit = (p: RentalProduct) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description || '',
      category: p.category,
      brand: p.brand || '',
      pricePerDay: p.pricePerDay,
      stock: p.stock,
      minDays: p.minDays,
      maxDays: p.maxDays,
      sizes: (p.sizes || []).join(','),
      colors: (p.colors || []).join(','),
      isActive: p.isActive,
      isFeatured: p.isFeatured,
    });
    setShowForm(true);
  };

  return (
    <div>
      <AdminPageHeader
        title="Rental Products"
        subtitle="Manage dresses, handbags, and accessories for rent"
        action={
          <button
            onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500 text-white rounded-lg text-sm"
          >
            <Plus size={16} /> Add Product
          </button>
        }
      />

      {showForm && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800 mb-6">
          <h3 className="font-semibold dark:text-white mb-4">{editingId ? 'Edit' : 'Add'} Rental Product</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { key: 'name', label: 'Name', type: 'text' },
              { key: 'brand', label: 'Brand', type: 'text' },
              { key: 'pricePerDay', label: 'Price/Day (₹)', type: 'number' },
              { key: 'stock', label: 'Stock', type: 'number' },
              { key: 'minDays', label: 'Min Days', type: 'number' },
              { key: 'maxDays', label: 'Max Days', type: 'number' },
            ].map(({ key, label, type }) => (
              <div key={key}>
                <label className="text-sm dark:text-gray-300">{label}</label>
                <input
                  type={type}
                  value={form[key as keyof typeof form] as string | number}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white mt-1"
                />
              </div>
            ))}
            <div>
              <label className="text-sm dark:text-gray-300">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white mt-1"
              >
                {['dress', 'handbag', 'accessory', 'shoes', 'other'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm dark:text-gray-300">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white mt-1"
                rows={2}
              />
            </div>
            <div>
              <label className="text-sm dark:text-gray-300">Sizes (comma-separated)</label>
              <input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white mt-1" />
            </div>
            <div>
              <label className="text-sm dark:text-gray-300">Colors (comma-separated)</label>
              <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white mt-1" />
            </div>
            <div className="flex gap-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm dark:text-gray-300">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active
              </label>
              <label className="flex items-center gap-2 text-sm dark:text-gray-300">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                Featured
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveProduct.mutate()} disabled={saveProduct.isPending} className="px-6 py-2 bg-rose-500 text-white rounded-lg text-sm">
              {saveProduct.isPending ? 'Saving...' : 'Save'}
            </button>
            <button onClick={() => { setShowForm(false); setEditingId(null); }} className="px-6 py-2 border rounded-lg text-sm dark:text-white dark:border-gray-700">
              Cancel
            </button>
          </div>
        </div>
      )}

      {isLoading ? <p className="dark:text-white">Loading...</p> : (
        <div className="space-y-3">
          {(products || []).map((p: RentalProduct) => (
            <div key={p._id} className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold dark:text-white">{p.name}</p>
                <p className="text-sm text-gray-500 capitalize">{p.category} · ₹{p.pricePerDay}/day · Stock: {p.stock}</p>
                <p className="text-xs text-gray-400">{p.minDays}-{p.maxDays} days rental</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {p.isActive ? 'Active' : 'Inactive'}
                </span>
                <button onClick={() => openEdit(p)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg dark:text-white">
                  <Pencil size={16} />
                </button>
                <button onClick={() => deleteProduct.mutate(p._id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {(!products || products.length === 0) && <p className="text-gray-500 text-center py-8">No rental products yet</p>}
        </div>
      )}
    </div>
  );
};

export default AdminRentalProducts;
