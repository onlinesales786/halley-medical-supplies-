import { NextResponse } from 'next/server';
import { auth } from '@/app/lib/auth';
import { supabaseAdmin } from '@/app/lib/supabase';

/** GET /api/cart — fetch the current user's cart items */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = session.user.id;

  // Get or create cart
  let { data: cart } = await supabaseAdmin
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (!cart) {
    const { data: newCart, error } = await supabaseAdmin
      .from('carts')
      .insert({ user_id: userId })
      .select('id')
      .single();

    if (error) {
      console.error('API /cart GET - Error creating cart:', error);
      return NextResponse.json({ error: 'Failed to create cart' }, { status: 500 });
    }
    cart = newCart;
  }

  const { data: items, error } = await supabaseAdmin
    .from('cart_items')
    .select('id, product_id, quantity')
    .eq('cart_id', cart.id);

  if (error) {
    console.error('API /cart GET - Error fetching cart items:', error);
    return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 });
  }

  return NextResponse.json({ items: items ?? [] });
}

/** POST /api/cart — add or update an item in the cart */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = session.user.id;
  const { productId, quantity = 1 } = await request.json();

  if (!productId || quantity < 1) {
    return NextResponse.json({ error: 'Invalid productId or quantity' }, { status: 400 });
  }

  // Get or create cart
  let { data: cart } = await supabaseAdmin
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (!cart) {
    const { data: newCart, error } = await supabaseAdmin
      .from('carts')
      .insert({ user_id: userId })
      .select('id')
      .single();

    if (error) {
      console.error('API /cart POST - Error creating cart:', error);
      return NextResponse.json({ error: 'Failed to create cart' }, { status: 500 });
    }
    cart = newCart;
  }

  // Upsert item (on conflict: increment quantity)
  const { error } = await supabaseAdmin.from('cart_items').upsert(
    { cart_id: cart.id, product_id: productId, quantity },
    { onConflict: 'cart_id,product_id', ignoreDuplicates: false }
  );

  if (error) {
    console.error('API /cart POST - Error upserting item:', error);
    return NextResponse.json({ error: 'Failed to add item' }, { status: 500 });
  }


  // Return updated cart
  const { data: items } = await supabaseAdmin
    .from('cart_items')
    .select('id, product_id, quantity')
    .eq('cart_id', cart.id);

  return NextResponse.json({ items: items ?? [] });
}
