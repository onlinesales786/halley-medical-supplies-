import Link from 'next/link';
import { Shield, Award, Users, Clock } from 'lucide-react';

const stats = [
  { value: '258,000+', label: 'Customers Served', icon: Users },
  { value: '500+', label: 'Products Available', icon: Shield },
  { value: '15+', label: 'Years of Experience', icon: Award },
  { value: '24/7', label: 'Customer Support', icon: Clock },
];

const values = [
  {
    title: 'Quality First',
    description: 'Every product we carry meets rigorous quality standards, sourced from trusted manufacturers and certified suppliers worldwide.',
  },
  {
    title: 'Patient Safety',
    description: "We believe every healthcare professional and patient deserves access to products that won't compromise their safety.",
  },
  {
    title: 'Transparency',
    description: 'Clear pricing, honest descriptions, and straightforward return policies — no hidden surprises.',
  },
  {
    title: 'Community',
    description: 'We support UAE healthcare workers and communities through partnerships with hospitals, clinics, and first responders.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-800 to-blue-600 text-white py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-extrabold mb-6">About Halley Medical Supplies</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Founded with a mission to make quality healthcare supplies accessible to every home, clinic, and hospital across the UAE.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6">Our Mission</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              At Halley Medical Supplies, we believe that access to high-quality medical equipment should never be a barrier to good health. Since our founding, we have been committed to bridging the gap between medical innovation and the everyday needs of patients, caregivers, and healthcare professionals across the UAE and beyond.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed mt-4">
              We partner with leading manufacturers to bring you products that are certified, reliable, and fairly priced — delivered to your door with care.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-blue-50 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ value, label, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="w-14 h-14 bg-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="text-white" size={26} />
                </div>
                <p className="text-4xl font-extrabold text-blue-800">{value}</p>
                <p className="text-gray-500 mt-1 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {values.map(({ title, description }) => (
              <div key={title} className="p-8 border border-blue-100 rounded-2xl hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-bold text-blue-800 mb-3">{title}</h3>
                <p className="text-gray-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-800 text-white py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold mb-4">Ready to shop with confidence?</h2>
          <p className="text-blue-200 mb-8 max-w-xl mx-auto">Browse our full range of certified medical supplies, delivered across the UAE.</p>
          <Link href="/" className="inline-block bg-white text-blue-800 font-bold py-4 px-10 rounded-full text-lg hover:bg-gray-100 transition-colors">
            Shop Now
          </Link>
        </div>
      </section>
    </div>
  );
}
