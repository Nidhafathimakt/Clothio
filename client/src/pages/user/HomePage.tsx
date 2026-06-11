import { useQuery } from '@tanstack/react-query';
import Slideshow from './Slideshow';
import CategorySection from './CategorySection';
import ServiceSection from './ServiceSection';
import PromotionBanner from './PromotionBanner';
import ProductCard from '../../components/product/ProductCard';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';

const HomePage = () => {
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['products', { featured: 'true' }],
    queryFn: () => productService.getAll({ featured: 'true', limit: 8 }),
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll,
  });

  const slides = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1483985988355-763728ad9cbf?w=1200',
      title: 'New Season Collection',
      description: 'Discover elegant styles for every occasion',
      buttonText: 'Shop Now',
      link: '/search',
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200',
      title: 'Rose Gold Essentials',
      description: 'Premium fashion at your fingertips',
      buttonText: 'Explore',
      link: '/category/dresses',
    },
  ];

  const mappedCategories = (categories || []).map((c: { _id: string; name: string; image: string; slug: string }) => ({
    id: c._id,
    name: c.name,
    image: c.image || 'https://via.placeholder.com/300',
    slug: c.slug || c.name.toLowerCase(),
  }));

  return (
    <div className="animate-fade-in">
      <Slideshow slides={slides} />
      <ServiceSection />
      {categoriesLoading ? (
        <div className="container mx-auto px-4 py-12 grid grid-cols-3 md:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : (
        <CategorySection categories={mappedCategories} />
      )}
      <section className="py-16 bg-blush/30 dark:bg-gray-800/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10 dark:text-white font-display">Featured Products</h2>
          {productsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {(productsData?.products || []).map((product: { _id: string }) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
      <PromotionBanner />
    </div>
  );
};

export default HomePage;
