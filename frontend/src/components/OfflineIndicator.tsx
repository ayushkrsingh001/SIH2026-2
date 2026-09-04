import React, { useState, useEffect } from 'react';

/**
 * OfflineIndicator — Shows a floating banner when the user goes offline
 * and auto-hides when connectivity returns.
 */
export const OfflineIndicator: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showBanner, setShowBanner] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      if (wasOffline) {
        // Show "back online" message briefly
        setShowBanner(true);
        setTimeout(() => setShowBanner(false), 3000);
      }
    };

    const handleOffline = () => {
      setIsOffline(true);
      setWasOffline(true);
      setShowBanner(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check initial state
    if (!navigator.onLine) {
      setIsOffline(true);
      setShowBanner(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [wasOffline]);

  if (!showBanner) return null;

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-semibold transition-all duration-500 animate-in slide-in-from-bottom-4 ${
        isOffline
          ? 'bg-amber-500 text-white'
          : 'bg-emerald-500 text-white'
      }`}
    >
      <span className="material-symbols-outlined text-lg">
        {isOffline ? 'cloud_off' : 'cloud_done'}
      </span>
      <span>
        {isOffline
          ? 'You are offline — using cached data'
          : 'Back online! Data will sync automatically'}
      </span>
      {!isOffline && (
        <button
          onClick={() => setShowBanner(false)}
          className="ml-2 hover:bg-white/20 rounded-full p-0.5 transition-colors"
        >
          <span className="material-symbols-outlined text-base">close</span>
        </button>
      )}
    </div>
  );
};
