import { auth } from '@/app/lib/auth';
import { redirect } from 'next/navigation';
import ProfileClient from './ProfileClient';
import { getShippingAddressesAction } from '../actions/user';
import { getUserOrdersAction } from '../actions/order';

export const metadata = {
  title: 'My Profile | Halley Medical Supplies',
};

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const [addresses, orders] = await Promise.all([
    getShippingAddressesAction(),
    getUserOrdersAction()
  ]);

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <ProfileClient 
          user={session.user} 
          initialAddresses={addresses} 
          initialOrders={orders} 
        />
      </div>
    </main>
  );
}
