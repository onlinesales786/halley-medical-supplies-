import { getProductsAction } from '../admin/actions';
import { toAED } from '../constants';
import Image from 'next/image';
import Link from 'next/link';
import ProductsAddToCart from './ProductsAddToCart';

export const metadata = {
  title: 'All Products | Halley Medical Supplies',
  description: 'Browse our full range of medical supplies and equipment.',
};

export default async function ProductsPage() {
  const products = await getProductsAction();

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">

        {/* Header */}
        <div className="mb-10">
          <h1
            className="text-3xl sm:text-4xl font-extrabold text-blue-950 tracking-tight mb-2"
            style={{ fontFamily: 'var(--font-sora)' }}
          >
            All Products
          </h1>
          <p className="text-gray-500 text-sm">
            {products?.length ?? 0} products available
          </p>
        </div>

        {/* Grid */}
        {!products || products.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p className="text-lg font-medium">No products found.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((product: any) => (
              <li
                key={product.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
              >
                {/* Image */}
                <Link
                  href={`/products/${product.id}`}
                  className="block relative aspect-square overflow-hidden bg-gray-50 p-4"
                >
                  <Image
                    src={product.image || ''}
                    alt={product.name}
                    fill
                    className="object-contain mix-blend-multiply p-3 group-hover:scale-105 transition-transform duration-500"
                    unoptimized
                  />
                  {product.is_new && (
                    <span className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                      New
                    </span>
                  )}
                  {product.is_top_seller && (
                    <span className="absolute top-3 left-3 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                      Top Seller
                    </span>
                  )}
                </Link>

                {/* Info */}
                <div className="flex flex-col flex-1 p-4">
                  {product.category && (
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                      {product.category}
                    </p>
                  )}
                  <Link href={`/products/${product.id}`}>
                    <h3 className="text-sm font-bold text-blue-950 line-clamp-2 leading-snug mb-3 hover:text-blue-600 transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <p className="text-base font-extrabold text-blue-600" style={{ fontFamily: 'var(--font-sora)' }}>
                      AED {toAED(product.price)}
                    </p>
                    <ProductsAddToCart productId={product.id} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
