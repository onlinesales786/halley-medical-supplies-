import ContactForm from './ContactForm';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const contactInfo = [
  { icon: MapPin, label: 'Address', value: 'Business Bay, Dubai, UAE' },
  { icon: Phone, label: 'Phone', value: '+971 4 000 0000' },
  { icon: Mail, label: 'Email', value: 'support@halleymedical.ae' },
  { icon: Clock, label: 'Business Hours', value: 'Sun–Thu: 9am – 6pm GST' },
];

export default function ContactPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-50 to-white py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold text-blue-800 mb-3">Contact Us</h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Have a question or need help with an order? We&apos;re here for you.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact info */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Get in Touch</h2>
              <div className="space-y-6">
                {contactInfo.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="text-blue-700" size={22} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
                      <p className="text-gray-800 font-medium">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 p-6 bg-blue-50 rounded-2xl">
                <h3 className="font-bold text-blue-800 mb-2">Need Urgent Help?</h3>
                <p className="text-gray-600 text-sm">
                  For order emergencies or urgent inquiries, call us directly. Our customer care team is available Sunday to Thursday, 9am to 6pm GST.
                </p>
              </div>
            </div>

            {/* Form */}
            <div>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
