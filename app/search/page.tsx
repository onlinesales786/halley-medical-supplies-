import Link from 'next/link';
import Image from 'next/image';
import { PRODUCTS, toAED } from '../constants';
import SearchAddToCart from './SearchAddToCart';

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = '' } = await searchParams;
  const query = q.toLowerCase().trim();

  const results = query
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      )
    : [];

  return (
    <div className="min-h-screen bg-white">
      {/* Search header */}
      <div className="bg-gradient-to-r from-blue-50 to-white py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-blue-800 mb-2">
            {query ? `Results for "${q}"` : 'Search Products'}
          </h1>
          {query && (
            <p className="text-gray-500">
              {results.length} {results.length === 1 ? 'product' : 'products'} found
            </p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {!query && (
          <p className="text-gray-500 text-center py-20">Enter a search term to find products.</p>
        )}

        {query && results.length === 0 && (
          <div className="text-center py-20">
            <p className="text-xl font-semibold text-gray-700 mb-2">No products found for &quot;{q}&quot;</p>
            <p className="text-gray-400 mb-6">Try a different keyword or browse our categories.</p>
            <Link href="/" className="inline-block px-6 py-3 bg-blue-700 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors">
              Back to Home
            </Link>
          </div>
        )}

        {results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.map((product) => (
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
                    <p className="text-xs text-blue-500 font-medium uppercase tracking-wide mb-1">{product.category}</p>
                    <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{product.name}</h3>
                    <p className="mt-2 text-lg font-bold text-gray-900">AED {toAED(product.price)}</p>
                  </div>
                </Link>
                <div className="px-3 pb-3 bg-blue-50">
                  <SearchAddToCart productId={product.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
