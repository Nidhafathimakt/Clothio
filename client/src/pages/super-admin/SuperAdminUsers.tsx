import { useQuery } from '@tanstack/react-query';
import { superAdminService } from '../../services/superAdminService';

const SuperAdminUsers = () => {
  const { data: users, isLoading } = useQuery({
    queryKey: ['super-all-users'],
    queryFn: superAdminService.getAllUsers,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8 dark:text-white">All Users</h1>
      {isLoading ? <p>Loading...</p> : (
        <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-left p-4 dark:text-white">Name</th>
                <th className="text-left p-4 dark:text-white">Email</th>
                <th className="text-left p-4 dark:text-white">Role</th>
                <th className="text-left p-4 dark:text-white">Status</th>
              </tr>
            </thead>
            <tbody>
              {(users || []).map((u: { _id: string; name: string; email: string; role: string; status: string }) => (
                <tr key={u._id} className="border-t dark:border-gray-700">
                  <td className="p-4 dark:text-white">{u.name}</td>
                  <td className="p-4 dark:text-white">{u.email}</td>
                  <td className="p-4 capitalize dark:text-white">{u.role}</td>
                  <td className="p-4 capitalize dark:text-white">{u.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SuperAdminUsers;
