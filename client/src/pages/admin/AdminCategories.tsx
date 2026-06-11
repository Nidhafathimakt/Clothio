import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '../../services/categoryService';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import { Plus, Trash2, FolderOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminCategories = () => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll,
  });

  const createCategory = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('description', description);
      return categoryService.create(fd);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category created');
      setName('');
      setDescription('');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteCategory = useMutation({
    mutationFn: categoryService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category deleted');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div>
      <AdminPageHeader
        title="Categories"
        subtitle="Organize products into collections"
      />

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 mb-8">
        <h3 className="font-semibold dark:text-white mb-4 flex items-center gap-2">
          <Plus size={18} className="text-rose-500" /> Add Category
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name"
            className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
          />
          <button
            onClick={() => createCategory.mutate()}
            disabled={!name.trim() || createCategory.isPending}
            className="px-6 py-2.5 bg-rose-500 text-white rounded-xl hover:bg-rose-600 disabled:opacity-50 transition"
          >
            {createCategory.isPending ? 'Adding...' : 'Add Category'}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(categories || []).map((c: { _id: string; name: string; description: string; slug: string; image?: string }) => (
            <div
              key={c._id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 flex gap-4 hover:shadow-md transition"
            >
              <div className="w-14 h-14 rounded-xl bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center flex-shrink-0">
                {c.image ? (
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <FolderOpen size={24} className="text-rose-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold dark:text-white">{c.name}</p>
                <p className="text-sm text-gray-500 truncate">{c.description || 'No description'}</p>
                <p className="text-xs text-gray-400 mt-1">/{c.slug}</p>
              </div>
              <button
                onClick={() => {
                  if (confirm('Delete this category?')) deleteCategory.mutate(c._id);
                }}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg self-start"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
