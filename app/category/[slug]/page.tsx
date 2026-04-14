import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { PRODUCTS, SLUG_TO_CATEGORY, toAED } from '../../constants';
import CategoryAddToCart from './CategoryAddToCart';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return Object.keys(SLUG_TO_CATEGORY).map((slug) => ({ slug }));
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const categoryName = SLUG_TO_CATEGORY[slug];

  if (!categoryName) notFound();

  const products = PRODUCTS.filter((p) => p.category === categoryName);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-50 to-white py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-sm text-gray-400 mb-4">
            <Link href="/" className="hover:text-blue-700">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-700 font-medium">{categoryName}</span>
          </nav>
          <h1 className="text-4xl font-extrabold text-blue-800 mb-2">{categoryName}</h1>
          <p className="text-gray-500">{products.length} products available</p>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No products in this category yet.</p>
            <Link href="/" className="mt-4 inline-block text-blue-700 font-semibold hover:underline">
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="flex flex-col rounded-xl border border-blue-100 overflow-hidden hover:ring-2 hover:ring-blue-700 hover:scale-105 transition-all duration-300">
                <Link href={`/products/${product.id}`} className="block group">
                  <div className="bg-gray-100 p-3 flex items-center justify-center h-48 overflow-hidden">
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={200}
                      height={200}
                      className="max-h-full w-auto object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                      unoptimized
                    />
                  </div>
                  <div className="p-3 bg-blue-50">
                    <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug h-10">{product.name}</h3>
                    {product.description && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">{product.description}</p>
                    )}
                    <p className="mt-2 text-lg font-bold text-gray-900">AED {toAED(product.price)}</p>
                  </div>
                </Link>
                <div className="px-3 pb-3 bg-blue-50">
                  <CategoryAddToCart productId={product.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
