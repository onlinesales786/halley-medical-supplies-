'use server';

import { supabaseAdmin } from '@/app/lib/supabase';
import { auth } from '@/app/lib/auth';

export async function placeOrderAction(payload: {
  addressId: string;
  paymentMethod: string;
  shippingSnapshot?: object;
  guestItems?: { productId: number, quantity: number }[];
  guestEmail?: string;
}) {
  const session = await auth();
  const userId = session?.user?.id;

  let cartItems: any[] = [];
  let userCartId: string | null = null;

  // 1. Get cart items securely
  if (userId) {
    const { data: cart } = await supabaseAdmin
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .single();
    
    if (cart) {
      userCartId = cart.id;
      const { data: dbItems } = await supabaseAdmin
        .from('cart_items')
        .select('product_id, quantity')
        .eq('cart_id', cart.id);
      cartItems = dbItems || [];
    }
  } else if (payload.guestItems && payload.guestItems.length > 0) {
    cartItems = payload.guestItems.map(i => ({ product_id: i.productId, quantity: i.quantity }));
  }

  if (cartItems.length === 0) {
    throw new Error('Your cart is empty.');
  }

  // 2. Fetch authentic product prices from the database
  const productIds = cartItems.map(i => i.product_id);
  const { data: products } = await supabaseAdmin
    .from('products')
    .select('*')
    .in('id', productIds);

  if (!products || products.length === 0) {
    throw new Error('Products not found in database.');
  }

  let subtotal = 0;
  const orderItemsToInsert: any[] = [];

  for (const item of cartItems) {
    const product = products.find((p: any) => p.id === item.product_id);
    if (product) {
      // Clean string like "$29.99" to float
      const priceStr = String(product.price).replace(/[^0-9.]/g, '');
      let priceNumeric = parseFloat(priceStr);
      
      // If product is saved in USD ($), convert to AED to match checkout
      if (String(product.price).includes('$')) {
        priceNumeric = priceNumeric * 3.67;
      }

      subtotal += priceNumeric * item.quantity;
      
      orderItemsToInsert.push({
        product_id: product.id,
        product_name: product.name,
        price: priceNumeric, // Saves the snapshot price at checkout
        quantity: item.quantity
      });
    }
  }

  const shippingFee = subtotal > 367 ? 0 : 25;
  const total = subtotal + shippingFee;
  
  // Generate tracking reference — timestamp + random suffix for near-zero collision probability
  const referenceId = `HMS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

  // 3. Insert the final order
  const { data: order, error: orderError } = await supabaseAdmin
    .from('orders')
    .insert({
      reference_id: referenceId,
      user_id: userId || null,
      guest_email: userId ? null : payload.guestEmail,
      shipping_address_id: payload.addressId === 'new' ? null : payload.addressId,
      shipping_snapshot: payload.shippingSnapshot || null,
      subtotal,
      shipping_fee: shippingFee,
      total,
      payment_method: payload.paymentMethod,
      status: 'pending'
    })
    .select('id, reference_id')
    .single();

  if (orderError) {
    throw new Error('Failed to create order: ' + orderError.message);
  }

  // 4. Insert the exact items
  const itemsToInsert = orderItemsToInsert.map(i => ({ ...i, order_id: order.id }));
  const { error: itemsError } = await supabaseAdmin
    .from('order_items')
    .insert(itemsToInsert);

  if (itemsError) {
    console.error('Failed to insert order items:', itemsError);
    // Proceed anyway as the main order was created
  }

  // 5. Clean up the database cart if the user was logged in
  if (userCartId) {
    await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('cart_id', userCartId);
  }

  // 6. Return the real tracking ID to the frontend
  return { success: true, referenceId: order.reference_id };
}

export async function getUserOrdersAction() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching user orders:', error);
    return [];
  }

  return data;
}
