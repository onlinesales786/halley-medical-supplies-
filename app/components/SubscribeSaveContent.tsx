"use client";

import React from 'react';

const SubscribeSaveContent: React.FC = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-white text-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-blue-800 mb-4">
            Subscribe & Save with Halley Medical
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-8">
            Never run out of your essential medical supplies. Enjoy automatic deliveries, exclusive discounts, and hassle-free management.
          </p>
          <a href="#" className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-full text-lg transition-all duration-300 shadow-lg">
            Get Started Today
          </a>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-12">Why Subscribe?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 border border-blue-100 rounded-md shadow-sm">
              <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Save Money</h3>
              <p className="text-gray-600">Enjoy up to 15% off on all subscribed items, plus free shipping on eligible orders.</p>
            </div>
            <div className="text-center p-6 border border-blue-100 rounded-md shadow-sm">
              <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Convenience</h3>
              <p className="text-gray-600">Set your delivery schedule and forget about reordering. We'll handle the rest.</p>
            </div>
            <div className="text-center p-6 border border-blue-100 rounded-md shadow-sm">
              <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Flexibility</h3>
              <p className="text-gray-600">Modify, pause, or cancel your subscription anytime, directly from your account.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-700 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Choose Products</h3>
              <p className="text-gray-600">Select your favorite medical supplies eligible for subscription.</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-700 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Set Schedule</h3>
              <p className="text-gray-600">Decide how often you want your deliveries – weekly, monthly, or quarterly.</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-700 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Enjoy Savings</h3>
              <p className="text-gray-600">Your products are automatically delivered, and you save money on every order!</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-12">Frequently Asked Questions</h2>
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="border border-blue-100 rounded-md p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">How do I manage my subscription?</h3>
              <p className="text-gray-600">You can easily manage all your subscriptions from your account dashboard. Here you can change quantities, update delivery schedules, pause, or cancel your subscription.</p>
            </div>
            <div className="border border-blue-100 rounded-md p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Can I combine subscriptions with other discounts?</h3>
              <p className="text-gray-600">Subscription discounts are typically exclusive and cannot be combined with other promotional offers unless explicitly stated.</p>
            </div>
            <div className="border border-blue-100 rounded-md p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">What if a product is out of stock?</h3>
              <p className="text-gray-600">In rare cases of a product being out of stock, we will notify you immediately and offer alternatives or the option to skip that delivery.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SubscribeSaveContent;
