import { supabaseAdmin } from '../../lib/supabase';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import RecommendedProducts from '../../components/RecommendedProducts';
import ImageGallery from './ImageGallery';
import BuyPanel from './BuyPanel';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const numericId = parseInt(id, 10);
  if (isNaN(numericId)) notFound();

  const { data: dbProduct } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq('id', numericId)
    .single();

  if (!dbProduct) notFound();

  const product = {
    id: dbProduct.id,
    name: dbProduct.name,
    description: dbProduct.description || '',
    price: dbProduct.price,
    image: dbProduct.image || '',
    category: dbProduct.category || '',
    rating: Number(dbProduct.rating) || 4.5,
    reviews: dbProduct.reviews || 0,
    isNew: dbProduct.is_new || false,
  };

  const specEntries = Object.entries(dbProduct.specifications || {});

  // Fetch recommended products (excluding current product)
  const { data: recommendedProducts } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq('is_recommended', true)
    .neq('id', numericId)
    .limit(8);

  const features = [
    'High-quality medical grade material for professional use',
    'Ergonomic design for extended comfortable use',
    'Durable and long-lasting construction',
    'Easy to clean and maintain',
    'Meets international safety standards',
  ];

  const reviews = [
    { name: 'John Doe', date: 'November 20, 2025', rating: 5, text: 'This product exceeded my expectations! The quality is superb, and it arrived quickly. Highly recommended for anyone looking for reliable medical supplies.' },
    { name: 'Jane Smith', date: 'November 18, 2025', rating: 4, text: "Good product, does what it's supposed to. Shipping was a bit slow, but the item itself is solid." },
    { name: 'Ahmed Al-Fahim', date: 'November 22, 2025', rating: 5, text: 'Excellent quality and fast delivery. Very happy with my purchase. Will definitely buy again.' },
  ];

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        <Breadcrumbs category={product.category} productName={product.name} />

        {/* ── Split layout ─────────────────────────────────────────────── */}
        <div className="mt-6 flex flex-col lg:flex-row gap-10 items-start">

          {/* LEFT — scrollable */}
          <div className="flex-1 min-w-0">

            <ImageGallery image={product.image} name={product.name} isNew={product.isNew} inStock={true} />

            {/* Description */}
            <section className="mt-10 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" fill="none" stroke="#3b82f6" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
                  </svg>
                </div>
                <h2 className="text-lg font-extrabold text-blue-950">Description</h2>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
            </section>

            {/* Specifications */}
            {specEntries.length > 0 && (
              <section className="mt-10 pt-8 border-t border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                    <svg width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/>
                    </svg>
                  </div>
                  <h2 className="text-lg font-extrabold text-blue-950">Specifications</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {specEntries.map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                      <span className="text-xs font-semibold text-gray-500">{key}</span>
                      <span className="text-xs font-bold text-blue-950">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Features */}
            <section className="mt-10 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" fill="none" stroke="#ca8a04" strokeWidth="2" viewBox="0 0 24 24">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <h2 className="text-lg font-extrabold text-blue-950">Key Features</h2>
              </div>
              <ul className="flex flex-col gap-3">
                {features.map((f, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check size={11} className="text-green-600" strokeWidth={3} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
            </section>

            {/* Customer Reviews */}
            <section className="mt-10 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <h2 className="text-lg font-extrabold text-blue-950">Customer Reviews</h2>
              </div>

              {/* Rating summary */}
              <div className="flex items-center gap-6 bg-gray-50 border border-gray-100 rounded-2xl p-5 mb-6">
                <div className="text-center flex-shrink-0">
                  <p className="text-5xl font-extrabold text-blue-950 leading-none">{product.rating.toFixed(1)}</p>
                  <div className="flex justify-center gap-0.5 mt-2 mb-1">
                    {[1,2,3,4,5].map((s) => (
                      <svg key={s} width="14" height="14" viewBox="0 0 24 24"
                        fill={s <= Math.round(product.rating) ? '#f59e0b' : 'none'}
                        stroke="#f59e0b" strokeWidth="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                      </svg>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400">{product.reviews} reviews</p>
                </div>
                <div className="flex-1 flex flex-col gap-1.5">
                  {[5,4,3,2,1].map((star) => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 w-6 text-right">{star}★</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full"
                          style={{ width: star === 5 ? '78%' : star === 4 ? '15%' : star === 3 ? '5%' : star === 2 ? '2%' : '0%' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review cards */}
              <div className="flex flex-col gap-4">
                {reviews.map((r, i) => (
                  <div key={i} className="border border-gray-100 rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                        {r.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-blue-950">{r.name}</p>
                        <p className="text-xs text-gray-400">{r.date}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5 mb-2">
                      {[1,2,3,4,5].map((s) => (
                        <svg key={s} width="12" height="12" viewBox="0 0 24 24"
                          fill={s <= r.rating ? '#f59e0b' : 'none'}
                          stroke="#f59e0b" strokeWidth="2">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{r.text}</p>
                  </div>
                ))}
              </div>
            </section>

          </div>{/* /left */}

          {/* RIGHT — sticky buy panel */}
          <div className="w-full lg:w-[300px] xl:w-[320px] flex-shrink-0">
            <BuyPanel
              productId={product.id}
              name={product.name}
              price={product.price}
              category={product.category}
              rating={product.rating}
              reviews={product.reviews}
            />
          </div>

        </div>{/* /split layout */}

      </div>

      {/* Recommended products */}
      <RecommendedProducts dbProducts={recommendedProducts ?? []} />
    </div>
  );
}
