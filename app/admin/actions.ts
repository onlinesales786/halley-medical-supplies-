'use server';

import { supabaseAdmin } from '@/app/lib/supabase';
import { auth } from '@/app/lib/auth';

// ─── Categories ─────────────────────────────────────────────────────────────

export async function getCategoriesAction() {
  const { data, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function addCategoryAction(cat: any) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');
  
  const { data, error } = await supabaseAdmin
    .from('categories')
    .insert([{
      name: cat.name,
      items: cat.items,
      image: cat.image,
      highlighted: cat.highlighted
    }])
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateCategoryAction(id: string, cat: any) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('categories')
    .update({
      name: cat.name,
      items: cat.items,
      image: cat.image,
      highlighted: cat.highlighted
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteCategoryAction(id: string) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('categories')
    .delete()
    .eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}

// ─── Products ───────────────────────────────────────────────────────────────

export async function getProductsAction() {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function addProductAction(prod: any) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('products')
    .insert([{
      name: prod.name,
      description: prod.description,
      price: prod.price,
      image: prod.image,
      category: prod.category,
      rating: prod.rating,
      reviews: prod.reviews,
      is_new: prod.isNew,
      is_top_seller: prod.isTopSeller,
      is_recommended: prod.isRecommended,
      specifications: prod.specifications
    }])
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateProductAction(id: number, prod: any) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('products')
    .update({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      image: prod.image,
      category: prod.category,
      rating: prod.rating,
      reviews: prod.reviews,
      is_new: prod.isNew,
      is_top_seller: prod.isTopSeller,
      is_recommended: prod.isRecommended,
      specifications: prod.specifications
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteProductAction(id: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('products')
    .delete()
    .eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}

// ─── Storage ────────────────────────────────────────────────────────────────

export async function uploadImageAction(formData: FormData, target: 'prod' | 'cat') {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const file = formData.get('file') as File;
  if (!file) throw new Error('No file provided');

  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 6)}.${fileExt}`;
  const filePath = `${target === 'prod' ? 'products' : 'categories'}/${fileName}`;

  const { error } = await supabaseAdmin.storage
    .from('images')
    .upload(filePath, file);

  if (error) throw new Error(error.message);

  const { data: { publicUrl } } = supabaseAdmin.storage
    .from('images')
    .getPublicUrl(filePath);

  return publicUrl;
}
