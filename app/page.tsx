import Image from "next/image";
import Hero from "./components/Hero";
import Categories from "./components/Categories";
import LatestProducts from "./components/LatestProducts";
import TopSellers from "./components/TopSellers";
import RecommendedProducts from "./components/RecommendedProducts";
import { Benefits } from "./components/Benefits";
import { getCategoriesAction, getProductsAction } from "./admin/actions";

export default async function Home() {
  const dbCategories = await getCategoriesAction();
  const dbProducts = await getProductsAction();

  const mappedProducts = dbProducts.map((p: any) => ({
    id: p.id,
    name: p.name,
    description: p.description || '',
    price: p.price,
    image: p.image || '',
    category: p.category || '',
    rating: Number(p.rating) || 4.5,
    reviews: p.reviews || 0,
    isNew: p.is_new || false,
    isTopSeller: p.is_top_seller || false,
    isRecommended: p.is_recommended || false,
    specifications: p.specifications || {}
  }));

  const latestProducts = mappedProducts.filter((p: any) => p.isNew);
  const topSellers = mappedProducts.filter((p: any) => p.isTopSeller);
  const recommendedProducts = mappedProducts.filter((p: any) => p.isRecommended);

  return (
    <main>
      <Hero />
      <Categories dbCategories={dbCategories} />
      <LatestProducts dbProducts={latestProducts} />
      <TopSellers dbProducts={topSellers} />
      <RecommendedProducts dbProducts={recommendedProducts} />
      <Benefits />
    </main>
  );
}
