import { Link } from 'react-router-dom';

const promotions = [
  {
    title: 'Premium Subscription',
    description: 'Unlock AI Fashion Stylist, exclusive discounts on rentals & laundry, and priority support.',
    buttonText: 'View Plans',
    link: '/subscriptions',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800',
    reverse: false,
  },
  {
    title: 'Rent Designer Dresses',
    description: 'Wear stunning designer pieces for your special occasions at a fraction of the retail price.',
    buttonText: 'Explore Rentals',
    link: '/rental-service',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800',
    reverse: true,
  },
];

const PromotionBanner = () => (
  <section className="py-12 bg-white dark:bg-gray-900">
    <div className="container mx-auto px-4 space-y-16">
      {promotions.map((promo) => (
        <div
          key={promo.title}
          className={`flex flex-col ${promo.reverse ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-8`}
        >
          <div className="w-full md:w-1/2">
            <img src={promo.image} alt={promo.title} className="w-full h-64 md:h-80 object-cover rounded-2xl shadow-lg" />
          </div>
          <div className="w-full md:w-1/2 space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold dark:text-white font-display">{promo.title}</h2>
            <p className="text-gray-600 dark:text-gray-400">{promo.description}</p>
            <Link
              to={promo.link}
              className="inline-block bg-rose-500 text-white px-8 py-3 rounded-xl font-medium hover:bg-rose-600 transition"
            >
              {promo.buttonText}
            </Link>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default PromotionBanner;
