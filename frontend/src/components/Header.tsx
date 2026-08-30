import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabaseClient';

export const Header = () => {
  const { t, i18n } = useTranslation();
  const { user, signOut, profileName, role } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const isVet = role === 'vet' || role === 'veterinarian';

  const getDisplayName = () => {
    if (profileName) return profileName.split(' ')[0];
    if (user?.user_metadata?.full_name) return user.user_metadata.full_name.split(' ')[0];
    if (user?.email) return user.email.split('@')[0];
    return 'My Profile';
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  // Fetch notifications for authenticated users
  useEffect(() => {
    if (!user) return;

    const fetchNotifs = async () => {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(15);
      if (data) {
        const clearedBefore = localStorage.getItem(`cleared_notifs_${user.id}`);
        if (clearedBefore) {
          setNotifications(data.filter((n: any) => new Date(n.created_at) > new Date(clearedBefore)));
        } else {
          setNotifications(data);
        }
      }
    };

    fetchNotifs();

    // Realtime subscription for new notifications
    const channel = supabase
      .channel(`header-notifs-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` }, (payload) => {
        const clearedBefore = localStorage.getItem(`cleared_notifs_${user.id}`);
        if (!clearedBefore || new Date(payload.new.created_at) > new Date(clearedBefore)) {
          setNotifications(prev => [payload.new, ...prev]);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markNotifRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const clearAllNotifications = async () => {
    if (!user) return;
    // Mark the current time as the "cleared before" threshold in localStorage
    localStorage.setItem(`cleared_notifs_${user.id}`, new Date().toISOString());
    setNotifications([]);
    // Optionally also mark them as read in DB so they don't show as unread if accessed from another device
    await supabase.from('notifications').update({ is_read: true }).eq('recipient_id', user.id).eq('is_read', false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 transition-all duration-300 shadow-sm">
      {/* Government Trust Banner */}
      <div className="bg-[#003818] text-white/90 py-1.5 px-4 md:px-12 lg:px-16 text-xs font-semibold tracking-wide flex justify-between items-center w-full border-b border-emerald-900">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-sm text-amber-500">assured_workload</span>
          <span>{t('dept_animal_husbandry')}</span>
        </div>
        <div className="hidden md:flex gap-4">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-xs text-amber-500">phone_in_talk</span>
            {t('helpline_toll_free')}
          </span>
        </div>
      </div>
      
      <div className="flex justify-between items-center px-3 md:px-10 lg:px-16 h-16 w-full max-w-[1440px] mx-auto gap-1">
        {/* Brand */}
        <div className="flex items-center shrink-0 -my-4">
          <img src="/main_logo_transparent.png" alt="Pashu Rakshak" className="h-20 md:h-[88px] w-auto object-contain" />
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-1.5 md:gap-4 ml-auto">
          {/* Language Pills selector */}
          <div className="flex items-center p-0.5 bg-gray-150/60 rounded-xl border border-gray-250/20 shrink-0">
            <button 
              onClick={() => changeLanguage('en')} 
              className={`px-1.5 md:px-3 py-1 text-[10px] md:text-xs font-bold rounded-lg transition-all duration-200 ${
                i18n.language === 'en' 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              EN
            </button>
            <button 
              onClick={() => changeLanguage('hi')} 
              className={`px-1.5 md:px-3 py-1 text-[10px] md:text-xs font-bold rounded-lg transition-all duration-200 ${
                i18n.language === 'hi' 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              हिंदी
            </button>
            <button 
              onClick={() => changeLanguage('mr')} 
              className={`px-1.5 md:px-3 py-1 text-[10px] md:text-xs font-bold rounded-lg transition-all duration-200 ${
                i18n.language === 'mr' 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              मराठी
            </button>
          </div>
          
          {user ? (
            <div className="flex items-center gap-1.5 md:gap-4 shrink-0">
              {/* Notification Bell */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-[38px] h-[38px] hover:bg-gray-50 rounded-xl relative transition-colors flex items-center justify-center border border-gray-200 bg-white shadow-sm"
                >
                  <span className="material-symbols-outlined text-gray-700 text-[20px]">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-pulse shadow-sm">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 bg-white border border-gray-200 shadow-2xl rounded-2xl z-50 max-h-[400px] overflow-y-auto overflow-x-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-gray-100 font-bold flex justify-between items-center bg-gray-50/50 sticky top-0 backdrop-blur-sm">
                      <span className="flex items-center gap-2 text-sm text-gray-800">
                        <span className="material-symbols-outlined text-sm text-primary">notifications</span>
                        {t('notifications')}
                      </span>
                      <div className="flex items-center gap-2">
                        {notifications.length > 0 && (
                          <button onClick={clearAllNotifications} className="text-xs text-red-500 hover:text-red-700 font-bold px-2 py-1 bg-red-50 hover:bg-red-100 rounded-md transition-colors">
                            Clear All
                          </button>
                        )}
                        <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-150 rounded-full transition-colors flex items-center justify-center">
                          <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-500">{t('no_notifications')}</div>
                      ) : notifications.map(n => {
                        const isAlert = n.type === 'alert';
                        return (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            markNotifRead(n.id);
                            if (n.reference_id && n.reference_type === 'disease_report') {
                              setShowNotifications(false);
                              navigate(`/case/${n.reference_id}`);
                            } else if (isAlert) {
                              setShowNotifications(false);
                            }
                          }}
                          className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${!n.is_read && !isAlert ? 'bg-blue-50/40' : ''} ${isAlert ? 'bg-red-50 hover:bg-red-100 border-l-4 border-red-500' : ''}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <h4 className={`font-bold text-sm flex items-center gap-2 ${isAlert ? 'text-red-800' : 'text-gray-900'}`}>
                              {!n.is_read && <span className={`w-2 h-2 rounded-full inline-block shrink-0 ${isAlert ? 'bg-red-600' : 'bg-blue-500'}`}></span>}
                              {n.title}
                            </h4>
                          </div>
                          <p className={`text-xs mt-1 leading-relaxed line-clamp-2 ${isAlert ? 'text-red-900 font-medium' : 'text-gray-600'}`}>{n.message}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className={`text-[10px] ${isAlert ? 'text-red-400' : 'text-gray-400'}`}>{new Date(n.created_at).toLocaleString()}</span>
                            {n.reference_id && n.reference_type === 'disease_report' && (
                              <span className="text-[10px] text-blue-600 font-bold">{t('view_case_arrow')}</span>
                            )}
                          </div>
                        </div>
                      )})}
                    </div>
                  </div>
                )}
              </div>

              <Link to="/profile" className="text-sm font-bold text-gray-700 hover:text-primary transition-colors flex items-center gap-1.5 px-2 md:px-3 py-1.5 rounded-xl border border-gray-200 bg-white shrink-0">
                <span className="material-symbols-outlined text-[18px] text-primary">account_circle</span>
                <span className="hidden sm:block">{getDisplayName()}</span>
              </Link>
              <span className="hidden sm:inline text-gray-300">|</span>
              <button onClick={signOut} className="text-sm text-gray-600 hover:text-red-600 font-bold transition-colors flex items-center shrink-0">
                <span className="hidden sm:inline">{t('logout')}</span>
                <span className="material-symbols-outlined sm:hidden text-[22px]">logout</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden md:flex items-center justify-center bg-gradient-to-r from-primary to-primary-container text-on-primary font-semibold text-sm px-6 py-2.5 rounded-xl hover:opacity-95 shadow-sm shadow-primary/10 hover:shadow-md transition-all duration-200">
              {t('login')}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
