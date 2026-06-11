import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  trend?: string;
}

const StatCard = ({ label, value, icon: Icon, color, trend }: StatCardProps) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{label}</p>
        <p className="text-3xl font-bold mt-2 dark:text-white">{value}</p>
        {trend && <p className="text-xs text-green-600 mt-2">{trend}</p>}
      </div>
      <div className={`${color} p-3 rounded-xl text-white shadow-lg`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

export default StatCard;
