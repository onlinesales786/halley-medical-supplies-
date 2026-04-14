'use server';

import { supabaseAdmin } from '@/app/lib/supabase';
import { auth } from '@/app/lib/auth';

export type ShippingAddress = {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company?: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  country: string;
  is_default: boolean;
  usage_count: number;
};

// ─── Get all addresses for the authenticated user ─────────────────────────────
export async function getShippingAddressesAction() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const { data, error } = await supabaseAdmin
    .from('shipping_addresses')
    .select('*')
    .eq('user_id', session.user.id)
    .order('is_default', { ascending: false })
    .order('usage_count', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching addresses:', error);
    return [];
  }

  return data as ShippingAddress[];
}

// ─── Add a new address ────────────────────────────────────────────────────────
export async function addShippingAddressAction(address: Omit<ShippingAddress, 'id' | 'user_id' | 'is_default' | 'usage_count'> & { is_default?: boolean }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');

  // If this is the default, unset default on others
  if (address.is_default) {
    await supabaseAdmin
      .from('shipping_addresses')
      .update({ is_default: false })
      .eq('user_id', session.user.id);
  }

  const { data, error } = await supabaseAdmin
    .from('shipping_addresses')
    .insert([{ ...address, user_id: session.user.id, usage_count: 1 }])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as ShippingAddress;
}

// ─── Increment usage count ────────────────────────────────────────────────────
export async function incrementAddressUsageAction(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');

  const { data: address } = await supabaseAdmin
    .from('shipping_addresses')
    .select('usage_count')
    .eq('id', id)
    .eq('user_id', session.user.id)
    .single();

  if (address) {
    await supabaseAdmin
      .from('shipping_addresses')
      .update({ usage_count: (address.usage_count || 0) + 1 })
      .eq('id', id)
      .eq('user_id', session.user.id);
  }
}

// ─── Delete an address ────────────────────────────────────────────────────────
export async function deleteShippingAddressAction(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('shipping_addresses')
    .delete()
    .eq('id', id)
    .eq('user_id', session.user.id);

  if (error) throw new Error(error.message);
  return true;
}

// ─── Set an address as default ────────────────────────────────────────────────
export async function setDefaultShippingAddressAction(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');

  // Unset all defaults for this user
  await supabaseAdmin
    .from('shipping_addresses')
    .update({ is_default: false })
    .eq('user_id', session.user.id);

  // Set the specific one to default
  const { error } = await supabaseAdmin
    .from('shipping_addresses')
    .update({ is_default: true })
    .eq('id', id)
    .eq('user_id', session.user.id);

  if (error) throw new Error(error.message);
  return true;
}


