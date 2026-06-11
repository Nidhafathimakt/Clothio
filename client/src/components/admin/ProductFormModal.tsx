import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';

const productSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().min(1),
  discount: z.coerce.number().min(0).max(100).optional(),
  stock: z.coerce.number().min(0),
  category: z.string().min(1, 'Select a category'),
  brand: z.string().optional(),
  sizes: z.string().optional(),
  colors: z.string().optional(),
});

export type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ProductFormData) => void;
  categories: { _id: string; name: string }[];
  initial?: Partial<ProductFormData> & { _id?: string };
  loading?: boolean;
}

const ProductFormModal = ({
  open,
  onClose,
  onSubmit,
  categories,
  initial,
  loading,
}: ProductFormModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      discount: 0,
      sizes: 'S, M, L, XL',
      colors: 'Black, White',
    },
  });

  useEffect(() => {
    if (open) {
      reset(
        initial || {
          name: '',
          description: '',
          price: 0,
          discount: 0,
          stock: 0,
          category: '',
          brand: 'Clothio',
          sizes: 'S, M, L, XL',
          colors: 'Black, White',
        }
      );
    }
  }, [open, initial, reset]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <h2 className="text-xl font-semibold dark:text-white">
            {initial?._id ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X size={20} className="dark:text-white" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <Field label="Product Name" error={errors.name?.message}>
            <input {...register('name')} className={inputClass} />
          </Field>
          <Field label="Description" error={errors.description?.message}>
            <textarea {...register('description')} rows={3} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (₹)" error={errors.price?.message}>
              <input type="number" {...register('price')} className={inputClass} />
            </Field>
            <Field label="Discount (%)" error={errors.discount?.message}>
              <input type="number" {...register('discount')} className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Stock" error={errors.stock?.message}>
              <input type="number" {...register('stock')} className={inputClass} />
            </Field>
            <Field label="Brand" error={errors.brand?.message}>
              <input {...register('brand')} className={inputClass} />
            </Field>
          </div>
          <Field label="Category" error={errors.category?.message}>
            <select {...register('category')} className={inputClass}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Sizes (comma separated)" error={errors.sizes?.message}>
            <input {...register('sizes')} className={inputClass} placeholder="S, M, L" />
          </Field>
          <Field label="Colors (comma separated)" error={errors.colors?.message}>
            <input {...register('colors')} className={inputClass} placeholder="Black, White" />
          </Field>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg dark:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-rose-500 text-white rounded-lg hover:bg-rose-600 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const inputClass =
  'w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none text-sm';

const Field = ({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export default ProductFormModal;
