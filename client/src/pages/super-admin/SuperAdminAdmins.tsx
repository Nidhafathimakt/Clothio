import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { superAdminService } from '../../services/superAdminService';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const SuperAdminAdmins = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showForm, setShowForm] = useState(false);

  const { data: admins, isLoading } = useQuery({
    queryKey: ['super-admins'],
    queryFn: superAdminService.getAdmins,
  });

  const createAdmin = useMutation({
    mutationFn: () => superAdminService.createAdmin(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admins'] });
      toast.success('Admin created');
      setShowForm(false);
      setForm({ name: '', email: '', phone: '', password: '' });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteAdmin = useMutation({
    mutationFn: superAdminService.deleteAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admins'] });
      toast.success('Admin deleted');
    },
  });

  return (
    <div>
      <div className="flex justify-between mb-8">
        <h1 className="text-2xl font-bold dark:text-white">Manage Admins</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-rose-500 text-white rounded-lg">
          <Plus size={18} /> Create Admin
        </button>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl mb-6 space-y-4">
          {Object.keys(form).map((key) => (
            <input
              key={key}
              type={key === 'password' ? 'password' : 'text'}
              placeholder={key}
              value={form[key as keyof typeof form]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:text-white capitalize"
            />
          ))}
          <button onClick={() => createAdmin.mutate()} className="px-6 py-2 bg-gray-900 text-white rounded-lg">Create</button>
        </div>
      )}

      {isLoading ? <p>Loading...</p> : (
        <div className="space-y-3">
          {(admins || []).map((a: { _id: string; name: string; email: string }) => (
            <div key={a._id} className="bg-white dark:bg-gray-800 p-4 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-medium dark:text-white">{a.name}</p>
                <p className="text-sm text-gray-500">{a.email}</p>
              </div>
              <button onClick={() => deleteAdmin.mutate(a._id)} className="text-red-500"><Trash2 size={18} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SuperAdminAdmins;
