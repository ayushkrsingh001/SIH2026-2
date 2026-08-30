import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="w-full bg-[#002e14] text-gray-300 border-t border-emerald-900 py-6 px-6 md:px-12 lg:px-16 mt-auto">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-6 pb-6 border-b border-emerald-800/40">
        
        {/* Left - Brand Info */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white border border-white/20">
            <span className="material-symbols-outlined text-xl">shield_person</span>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-extrabold text-white tracking-wider uppercase leading-none">{t('app_name')}</span>
            <span className="text-[8px] font-bold text-amber-500 tracking-wider uppercase mt-0.5">{t('national_livestock_portal')}</span>
          </div>
        </div>

        {/* Center - Quick Navigation Inline */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
          <Link to="/symptoms" className="hover:text-white transition-colors">{t('symptom_checker_link')}</Link>
          <Link to="/vets" className="hover:text-white transition-colors">{t('locate_vet_link')}</Link>
          <Link to="/report/new" className="hover:text-white transition-colors">{t('report_case_link')}</Link>
          <Link to="/vaccinations" className="hover:text-white transition-colors">{t('vaccinations_link')}</Link>
        </div>

        {/* Right - Emergency Helpline Inline */}
        <div className="flex items-center gap-2 bg-[#001e0d] px-3.5 py-1.5 rounded-xl border border-emerald-800/30">
          <span className="material-symbols-outlined text-red-500 animate-pulse text-xs">phone_in_talk</span>
          <span className="text-xs font-bold text-white">{t('emergency_helpline')}</span>
        </div>

      </div>

      {/* Footer Bottom Bar */}
      <div className="max-w-[1440px] mx-auto pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-gray-400">
        <div className="text-center md:text-left">
          <span>{t('copyright')}</span>
        </div>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 font-medium">
          <Link to="/legal?type=privacy" className="hover:text-white transition-colors">{t('privacy_policy')}</Link>
          <Link to="/legal?type=terms" className="hover:text-white transition-colors">{t('terms_of_service')}</Link>
          <a href="mailto:support@pashurakshak.gov.in" className="hover:text-white transition-colors">{t('contact_us')}</a>
          <a href="mailto:feedback@pashurakshak.gov.in?subject=Pashu Rakshak Feedback" className="hover:text-white transition-colors">{t('share_feedback')}</a>
        </div>
      </div>
    </footer>
  );
};
