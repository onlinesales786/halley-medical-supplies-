import Link from 'next/link';
import { Truck, Package, RefreshCcw, Settings, Zap, Users } from 'lucide-react';

const services = [
  {
    icon: Package,
    title: 'Medical Supply Distribution',
    description: 'We distribute a comprehensive range of certified medical supplies to clinics, hospitals, pharmacies, and individual customers across the UAE.',
    features: ['500+ SKUs in stock', 'ISO-certified suppliers', 'Verified product authenticity'],
  },
  {
    icon: Users,
    title: 'Bulk & Institutional Orders',
    description: 'Special pricing and dedicated account management for healthcare institutions, government entities, and large organizations.',
    features: ['Volume discounts available', 'Dedicated account manager', 'Flexible payment terms'],
  },
  {
    icon: RefreshCcw,
    title: 'Subscribe & Save Program',
    description: 'Set up automatic recurring orders for your most-used supplies and save up to 15% on every delivery.',
    features: ['Up to 15% savings', 'Flexible schedules', 'Pause or cancel anytime'],
    cta: { label: 'Learn More', href: '/subscribe-save' },
  },
  {
    icon: Settings,
    title: 'Custom Medical Kits',
    description: "Build a tailored kit for your specific needs — first aid, emergency response, home care, or clinical use. We'll package it for you.",
    features: ['Custom product selection', 'Branded packaging available', 'Minimum order: 10 units'],
  },
  {
    icon: Zap,
    title: 'Same-Day Delivery (Dubai)',
    description: 'Order before 12pm and receive your supplies the same day within Dubai. Available for in-stock items.',
    features: ['Order by 12pm', 'Dubai coverage', 'Live tracking available'],
  },
  {
    icon: Truck,
    title: 'UAE-Wide Shipping',
    description: 'Fast, reliable delivery to all seven emirates. Standard 3–5 business day delivery or express 1–2 day options.',
    features: ['All 7 emirates covered', 'Express options available', 'Free shipping on AED 367+'],
  },
];

export default function ServicesPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-800 to-blue-600 text-white py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-extrabold mb-5">Our Services</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            From individual purchases to institutional supply chains — we&apos;ve built services to support every healthcare need.
          </p>
        </div>
      </section>

      {/* Services grid */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map(({ icon: Icon, title, description, features, cta }) => (
              <div key={title} className="flex flex-col p-8 border border-blue-100 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 bg-blue-700 rounded-2xl flex items-center justify-center mb-6">
                  <Icon className="text-white" size={26} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-500 leading-relaxed mb-5 flex-grow">{description}</p>
                <ul className="space-y-2 mb-6">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                {cta && (
                  <Link href={cta.href} className="text-sm font-semibold text-blue-700 hover:underline">
                    {cta.label} →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-50 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-blue-800 mb-4">Need a custom solution?</h2>
          <p className="text-gray-500 max-w-xl mx-auto mb-8">
            Whether you&apos;re a hospital, clinic, or government entity — contact us to discuss tailored supply agreements.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-blue-700 text-white font-bold py-4 px-10 rounded-full text-lg hover:bg-blue-800 transition-colors shadow-lg"
          >
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  );
}
