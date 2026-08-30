import React, { useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';

export const LegalPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isPrivacy = location.search.includes('type=privacy');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans">
      {/* Header */}
      <div className="bg-[#003818] text-white pt-6 pb-12 px-4 md:px-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="flex justify-start mb-4">
            <button 
              onClick={() => navigate(-1)} 
              className="flex items-center gap-1.5 text-emerald-100 hover:text-white font-bold bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back
            </button>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4 uppercase">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
          <p className="text-emerald-100 font-medium max-w-2xl mx-auto">
            Last Updated: August 2026. Official SIH Prototype Documentation.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 -mt-6 relative z-20 w-full mb-12">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-12">
          
          <div className="prose prose-emerald max-w-none text-gray-700">
            {isPrivacy ? (
              <>
                <p className="lead font-bold text-lg text-gray-900 mb-6">Your privacy is critically important to us. Pashu Rakshak is designed to protect your livestock and your data.</p>
                <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Data Collection</h3>
                <p>We collect essential data including your contact details, geolocation (for disease tracking), and livestock health records to provide timely alerts and veterinary services.</p>
                
                <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Data Usage</h3>
                <p>Your data is strictly used for livestock disease surveillance, outbreak prediction, and providing immediate veterinary support. We do not sell your personal data to third parties.</p>

                <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Data Security</h3>
                <p>All sensitive data, including Digital Pashu Passports, is secured using industry-standard encryption protocols mandated by the Government of India.</p>
              </>
            ) : (
              <>
                <p className="lead font-bold text-lg text-gray-900 mb-6">By accessing Pashu Rakshak, you agree to be bound by these terms of service.</p>
                <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Acceptance of Terms</h3>
                <p>The Pashu Rakshak platform is provided as a public service. By registering animals or filing disease reports, you confirm that the information provided is accurate to the best of your knowledge.</p>
                
                <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Medical Disclaimer</h3>
                <p>The AI-based symptom checker and preliminary diagnoses provided by this platform are strictly for early warning purposes and DO NOT replace professional veterinary advice.</p>

                <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Platform Abuse</h3>
                <p>Filing false disease reports to intentionally trigger fake outbreak alerts is strictly prohibited and may result in permanent suspension from the national registry.</p>
              </>
            )}
            
            <div className="mt-12 pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-500">For further queries, please <a href="mailto:contact@pashurakshak.gov.in" className="text-emerald-600 font-bold hover:underline">contact us</a>.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
