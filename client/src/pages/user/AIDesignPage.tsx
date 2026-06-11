import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Sparkles, Crown, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAIStylist } from '../../hooks/useAIStylist';
import { subscriptionService } from '../../services/subscriptionService';
import OutfitCard from '../../components/ai/OutfitCard';
import { Link } from 'react-router-dom';

interface StylingForm {
  age: string;
  occasion: string;
  bodyType: string;
  preferredColor: string;
  season: string;
  fashionStyle: string;
}

const AIDesignPage = () => {
  const { styling } = useAIStylist();
  const { register, handleSubmit } = useForm<StylingForm>();
  const [recommendations, setRecommendations] = useState<Record<string, string[]> | null>(null);

  const { data: mySub } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: subscriptionService.getMySubscription,
  });

  const isPremium = !!mySub && mySub.status === 'active';

  const onSubmit = async (data: StylingForm) => {
    if (!isPremium) return;
    const result = await styling.mutateAsync(data);
    setRecommendations(result);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Sparkles className="mx-auto text-rose-500 mb-4" size={40} />
        <h1 className="text-3xl font-bold dark:text-white font-display">AI Fashion Stylist</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Personalized outfit recommendations powered by AI</p>
        {!isPremium && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-xl text-sm">
            <Crown size={16} />
            <span>Premium subscription required for AI styling. </span>
            <Link to="/subscriptions" className="underline font-medium">Upgrade Now</Link>
          </div>
        )}
      </div>

      <div className="max-w-2xl mx-auto">
        <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 mb-8 ${!isPremium ? 'opacity-75' : ''}`}>
          <h2 className="text-xl font-semibold mb-6 dark:text-white flex items-center gap-2">
            Your Style Preferences
            {!isPremium && <Lock size={18} className="text-amber-500" />}
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} className="grid sm:grid-cols-2 gap-4">
            {[
              { name: 'age', label: 'Age', options: ['18-25', '26-35', '36-45', '45+'] },
              { name: 'occasion', label: 'Occasion', options: ['Casual', 'Office', 'Party', 'Wedding', 'Date Night'] },
              { name: 'bodyType', label: 'Body Type', options: ['Pear', 'Apple', 'Hourglass', 'Rectangle', 'Inverted Triangle'] },
              { name: 'preferredColor', label: 'Preferred Color', options: ['Blush Pink', 'Black', 'White', 'Rose Gold', 'Navy', 'Ivory'] },
              { name: 'season', label: 'Season', options: ['Spring', 'Summer', 'Monsoon', 'Winter'] },
              { name: 'fashionStyle', label: 'Fashion Style', options: ['Classic', 'Bohemian', 'Minimalist', 'Romantic', 'Trendy'] },
            ].map(({ name, label, options }) => (
              <div key={name}>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">{label}</label>
                <select
                  {...register(name as keyof StylingForm)}
                  disabled={!isPremium}
                  className="w-full px-4 py-2.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm disabled:opacity-50"
                >
                  <option value="">Select...</option>
                  {options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div className="sm:col-span-2">
              {isPremium ? (
                <button type="submit" disabled={styling.isPending} className="w-full py-3 bg-rose-500 text-white rounded-xl hover:bg-rose-600 disabled:opacity-50 flex items-center justify-center gap-2">
                  <Sparkles size={18} />
                  {styling.isPending ? 'Generating your look...' : 'Get Outfit Recommendations'}
                </button>
              ) : (
                <Link to="/subscriptions" className="w-full py-3 bg-rose-500 text-white rounded-xl hover:bg-rose-600 flex items-center justify-center gap-2">
                  <Crown size={18} />
                  Subscribe to Unlock AI Stylist
                </Link>
              )}
            </div>
          </form>
        </div>

        {recommendations && (
          <div className="animate-slide-up">
            <h2 className="text-2xl font-bold text-center mb-8 dark:text-white">Your Personalized Looks</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {recommendations.outfitSuggestions?.length > 0 && (
                <OutfitCard title="Outfit Suggestions" items={recommendations.outfitSuggestions} type="outfit" />
              )}
              {recommendations.matchingClothes?.length > 0 && (
                <OutfitCard title="Matching Pieces" items={recommendations.matchingClothes} type="outfit" />
              )}
              {recommendations.colorCombinations?.length > 0 && (
                <OutfitCard title="Color Combinations" items={recommendations.colorCombinations} type="color" />
              )}
              {recommendations.accessories?.length > 0 && (
                <OutfitCard title="Accessories" items={recommendations.accessories} type="accessory" />
              )}
              {recommendations.trendSuggestions?.length > 0 && (
                <OutfitCard title="Trending Now" items={recommendations.trendSuggestions} type="trend" />
              )}
              {recommendations.stylingTips?.length > 0 && (
                <OutfitCard title="Styling Tips" items={recommendations.stylingTips} type="tip" />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIDesignPage;
