interface OutfitCardProps {
  title: string;
  items: string[];
  type: 'outfit' | 'color' | 'accessory' | 'trend' | 'tip';
}

const typeStyles = {
  outfit: 'from-rose-500 to-pink-500',
  color: 'from-purple-500 to-violet-500',
  accessory: 'from-amber-500 to-orange-500',
  trend: 'from-blue-500 to-cyan-500',
  tip: 'from-emerald-500 to-teal-500',
};

const OutfitCard = ({ title, items, type }: OutfitCardProps) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition border border-gray-100 dark:border-gray-700">
    <div className={`h-2 bg-gradient-to-r ${typeStyles[type]}`} />
    <div className="p-5">
      <h3 className="font-semibold dark:text-white mb-3">{title}</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
            <span className="text-rose-400 mt-0.5">✦</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default OutfitCard;
