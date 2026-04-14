import { NextResponse } from 'next/server';
import { auth } from '@/app/lib/auth';
import { supabaseAdmin } from '@/app/lib/supabase';

interface GuestCartItem {
  productId: number;
  quantity: number;
}

/**
 * POST /api/cart/merge
 * Merges a guest (localStorage) cart into the authenticated user's server cart.
 * For items that already exist, quantities are added together.
 */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = session.user.id;
  const { items: guestItems }: { items: GuestCartItem[] } = await request.json();

  if (!Array.isArray(guestItems) || guestItems.length === 0) {
    // Nothing to merge — just return the current server cart
    const { data: cart } = await supabaseAdmin
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!cart) return NextResponse.json({ items: [] });

    const { data: items } = await supabaseAdmin
      .from('cart_items')
      .select('id, product_id, quantity')
      .eq('cart_id', cart.id);

    return NextResponse.json({ items: items ?? [] });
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
      console.error('API /cart/merge POST - Error creating cart:', error);
      return NextResponse.json({ error: 'Failed to create cart' }, { status: 500 });
    }
    cart = newCart;
  }

  // Fetch current server items for comparison
  const { data: serverItems } = await supabaseAdmin
    .from('cart_items')
    .select('id, product_id, quantity')
    .eq('cart_id', cart.id);

  const serverMap = new Map(
    (serverItems ?? []).map((item: any) => [item.product_id, item])
  );

  // Merge: upsert each guest item
  for (const guestItem of guestItems) {
    const existing = serverMap.get(guestItem.productId) as any;
    if (existing) {
      // Add quantities
      await supabaseAdmin
        .from('cart_items')
        .update({ quantity: existing.quantity + guestItem.quantity })
        .eq('id', existing.id);
    } else {
      await supabaseAdmin
        .from('cart_items')
        .insert({ cart_id: cart.id, product_id: guestItem.productId, quantity: guestItem.quantity });
    }
  }

  // Return merged cart
  const { data: mergedItems } = await supabaseAdmin
    .from('cart_items')
    .select('id, product_id, quantity')
    .eq('cart_id', cart.id);

  return NextResponse.json({ items: mergedItems ?? [] });
}
