import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { categoryService } from '../../services/categoryService';
import { productService } from '../../services/productService';
import ProductCard from '../../components/product/ProductCard';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';

const CategoryPage = () => {
  const { categoryName } = useParams<{ categoryName: string }>();

  const { data: category } = useQuery({
    queryKey: ['category', categoryName],
    queryFn: () => categoryService.getBySlug(categoryName || ''),
    enabled: !!categoryName,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', 'category', category?._id],
    queryFn: () => productService.getAll({ category: category?._id, limit: 20 }),
    enabled: !!category?._id,
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2 dark:text-white capitalize font-display">
        {category?.name || categoryName}
      </h1>
      {category?.description && (
        <p className="text-gray-500 mb-8">{category.description}</p>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {(data?.products || []).map((product: { _id: string }) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {!isLoading && (!data?.products || data.products.length === 0) && (
        <p className="text-center text-gray-500 py-12">No products in this category yet.</p>
      )}
    </div>
  );
};

export default CategoryPage;
