import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';

export const LandingPage = () => {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    if (user && role) {
      if (role === 'farmer') navigate('/dashboard');
      else if (role === 'vet' || role === 'veterinarian') navigate('/vet/portal');
      else if (role === 'admin') navigate('/admin/dashboard');
    }
  }, [user, role, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#004c22] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Dark Green Header */}
      <header className="bg-[#004c22] text-white py-4 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center w-full">
        <div className="flex items-center gap-12">
          <div className="text-2xl font-black tracking-wide">PASHU RAKSHAK</div>
          <nav className="hidden lg:flex gap-6 text-[11px] font-bold tracking-wider uppercase">
            <Link to="/symptoms" className="hover:text-gray-200">{t('symptom_checker')}</Link>
            <Link to="/vets" className="hover:text-gray-200">{t('find_vet')}</Link>
            <Link to="/report/new" className="hover:text-gray-200">{t('report_outbreak')}</Link>
            <Link to="/vaccinations" className="hover:text-gray-200">Vaccinations</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <div className="flex items-center gap-2 border-r border-green-700 pr-4 mr-2">
            <button onClick={() => i18n.changeLanguage('en')} className={`text-sm font-bold ${i18n.language === 'en' ? 'text-green-300' : 'text-gray-200'}`}>EN</button>
            <span className="text-green-700">|</span>
            <button onClick={() => i18n.changeLanguage('hi')} className={`text-sm font-bold ${i18n.language === 'hi' ? 'text-green-300' : 'text-gray-200'}`}>हिंदी</button>
            <span className="text-green-700">|</span>
            <button onClick={() => i18n.changeLanguage('mr')} className={`text-sm font-bold ${i18n.language === 'mr' ? 'text-green-300' : 'text-gray-200'}`}>मराठी</button>
          </div>
          <Link to="/login" className="bg-white text-[#004c22] px-6 py-2 rounded-md font-bold text-sm hover:bg-gray-100 transition-colors">
            {t('login')}
          </Link>
        </div>
      </header>

      {/* Sub-header Banner */}
      <div className="bg-[#f0f4f8] py-3 text-center text-sm font-medium text-gray-700 border-b border-gray-200">
        {t('gov_banner')}
      </div>

      {/* Hero Section */}
      <section className="relative w-full h-[650px] flex items-center">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ backgroundImage: "url('/new.landing.png')" }}
        ></div>
        {/* Gradient overlay for better text readability on the left */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent w-full md:w-2/3"></div>
        <div className="relative z-10 px-6 md:px-20 max-w-4xl -mt-16">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 leading-tight tracking-tight whitespace-pre-line">
            {t('hero_title')}
          </h1>
          <h2 className="text-2xl md:text-3xl text-white/90 mb-10 font-medium">
            {t('hero_subtitle')}
          </h2>
          <Link to="/symptoms" className="inline-flex items-center gap-2 bg-[#004c22] text-white px-8 py-4 rounded font-bold hover:bg-[#003818] transition-colors border-2 border-[#004c22] text-lg shadow-lg uppercase">
            {t('use_ai')} <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 px-6 md:px-12 lg:px-16 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Card 1 */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-2xl">stethoscope</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3 whitespace-pre-line">{t('card1_title')}</h3>
            <p className="text-gray-600 mb-6 flex-grow text-sm leading-relaxed">
              {t('card1_desc')}
            </p>
            <Link to="/symptoms" className="text-blue-700 font-bold text-sm inline-flex items-center gap-1 hover:underline">
              {t('card1_btn')} <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          {/* Card 2 */}
          <div className="bg-[#f8fcf9] border border-green-100 rounded-xl p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-2xl">location_on</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">{t('card2_title')}</h3>
            <p className="text-gray-600 mb-6 flex-grow text-sm leading-relaxed">
              {t('card2_desc')}
            </p>
            <Link to="/vets" className="text-green-700 font-bold text-sm inline-flex items-center gap-1 hover:underline">
              {t('card2_btn')} <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          {/* Card 3 */}
          <div className="bg-[#fef6f6] border border-red-100 rounded-xl p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-2xl">warning</span>
            </div>
            <h3 className="text-xl font-bold text-[#8a2424] mb-3">{t('card3_title')}</h3>
            <p className="text-gray-700 mb-6 flex-grow text-sm leading-relaxed">
              {t('card3_desc')}
            </p>
            <Link to="/report/new" className="text-[#8a2424] font-bold text-sm inline-flex items-center gap-1 hover:underline">
              {t('card3_btn')} <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
        </div>

        {/* Wide Card */}
        <div className="bg-[#fff9f0] border border-orange-100 rounded-xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start md:items-center gap-6">
            <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">calendar_today</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t('card4_title')}</h3>
              <p className="text-gray-700 text-sm">
                {t('card4_desc')}
              </p>
            </div>
          </div>
          <Link to="/vaccinations" className="text-gray-900 font-bold text-sm inline-flex items-center gap-1 shrink-0 hover:underline">
            {t('card4_btn')} <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#f8f9fa] border-t border-gray-200 py-8 px-6 md:px-12 mt-auto">
        <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-xl font-black text-[#004c22] leading-tight">
            Pashu<br/>Rakshak
          </div>
          <div className="text-gray-500 text-xs text-center lg:text-left">
            © 2025 Government of India - Department of Animal Husbandry & Dairying
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-semibold text-gray-600">
            <span className="text-gray-900 font-bold">Emergency Helpline: 1962</span>
            <a href="#" className="hover:text-gray-900">Privacy Policy</a>
            <a href="#" className="hover:text-gray-900">Contact Us</a>
            <a href="#" className="hover:text-gray-900">Share Feedback</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
