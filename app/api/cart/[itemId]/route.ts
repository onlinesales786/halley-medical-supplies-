import { NextResponse } from 'next/server';
import { auth } from '@/app/lib/auth';
import { supabaseAdmin } from '@/app/lib/supabase';

/** Verify the item belongs to the current user's cart. Returns cartId or null. */
async function getAuthorizedCartId(userId: string, itemId: string): Promise<string | null> {
  const { data: cart } = await supabaseAdmin
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (!cart) return null;

  const { data: item } = await supabaseAdmin
    .from('cart_items')
    .select('id')
    .eq('id', itemId)
    .eq('cart_id', cart.id)
    .single();

  return item ? cart.id : null;
}

/** PATCH /api/cart/[itemId] — update item quantity */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { itemId } = await params;
  const { quantity } = await request.json();

  if (quantity < 1) {
    return NextResponse.json({ error: 'Quantity must be at least 1' }, { status: 400 });
  }

  const cartId = await getAuthorizedCartId(session.user.id, itemId);
  if (!cartId) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  const { error } = await supabaseAdmin
    .from('cart_items')
    .update({ quantity, updated_at: new Date().toISOString() })
    .eq('id', itemId);

  if (error) {
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
  }

  // Return updated cart
  const { data: items } = await supabaseAdmin
    .from('cart_items')
    .select('id, product_id, quantity')
    .eq('cart_id', cartId);

  return NextResponse.json({ items: items ?? [] });
}

/** DELETE /api/cart/[itemId] — remove item from cart */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { itemId } = await params;

  const cartId = await getAuthorizedCartId(session.user.id, itemId);
  if (!cartId) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  const { error } = await supabaseAdmin
    .from('cart_items')
    .delete()
    .eq('id', itemId);

  if (error) {
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }

  // Return updated cart
  const { data: items } = await supabaseAdmin
    .from('cart_items')
    .select('id, product_id, quantity')
    .eq('cart_id', cartId);

  return NextResponse.json({ items: items ?? [] });
}
