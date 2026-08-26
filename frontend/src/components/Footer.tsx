import React from 'react';

export const Footer = () => {
  return (
    <footer className="w-full py-8 px-4 md:px-12 border-t border-outline-variant bg-inverse-surface dark:bg-surface-container-lowest mt-auto mb-16 md:mb-0">
      <div className="w-full md:px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-inverse-on-surface dark:text-on-surface text-center md:text-left">
            © 2026 Department of Animal Husbandry, Government of India. Prototype for SIH.
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          <a className="font-bold uppercase text-surface-variant hover:text-primary-fixed transition-colors" href="#">Privacy Policy</a>
          <a className="font-bold uppercase text-surface-variant hover:text-primary-fixed transition-colors" href="#">Terms of Service</a>
          <a className="font-bold uppercase text-surface-variant hover:text-primary-fixed transition-colors" href="#">National Helpline: 1962</a>
        </div>
      </div>
    </footer>
  );
};
