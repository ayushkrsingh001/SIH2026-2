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
      if (data) setNotifications(data);
    };

    fetchNotifs();

    // Realtime subscription for new notifications
    const channel = supabase
      .channel(`header-notifs-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` }, (payload) => {
        setNotifications(prev => [payload.new, ...prev]);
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

  return (
    <header className="sticky top-0 z-50 bg-surface dark:bg-inverse-surface border-b border-outline-variant dark:border-outline">
      {/* Government Trust Banner */}
      <div className="bg-primary-container text-on-primary-container py-1 px-4 md:px-12 text-xs font-bold flex justify-between items-center w-full">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">assured_workload</span>
          <span>Department of Animal Husbandry, Government of India</span>
        </div>
        <div className="hidden md:flex gap-4">
          <span>Helpline: 1962</span>
        </div>
      </div>
      
      <div className="flex justify-between items-center px-4 md:px-10 lg:px-16 h-16 w-full">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-3xl">shield_person</span>
          <span className="text-3xl font-bold text-primary tracking-tight">{t('app_name')}</span>
        </Link>
        
        {/* Actions */}
        <div className="flex items-center gap-4 ml-auto">
          <div className="flex items-center gap-2 border-r border-outline-variant pr-4 mr-2">
            <button onClick={() => changeLanguage('en')} className={`text-sm font-bold ${i18n.language === 'en' ? 'text-primary' : 'text-on-surface-variant'}`}>EN</button>
            <span className="text-outline-variant">|</span>
            <button onClick={() => changeLanguage('hi')} className={`text-sm font-bold ${i18n.language === 'hi' ? 'text-primary' : 'text-on-surface-variant'}`}>हिंदी</button>
            <span className="text-outline-variant">|</span>
            <button onClick={() => changeLanguage('mr')} className={`text-sm font-bold ${i18n.language === 'mr' ? 'text-primary' : 'text-on-surface-variant'}`}>मराठी</button>
          </div>
          
          {user ? (
            <div className="flex items-center gap-4">
              {/* Notification Bell */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 hover:bg-gray-100 rounded-full relative transition-colors flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-gray-700">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold w-4.5 h-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center rounded-full border-2 border-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 shadow-xl rounded-xl z-50 max-h-[400px] overflow-y-auto">
                    <div className="p-4 border-b border-gray-100 font-bold flex justify-between items-center bg-gray-50 sticky top-0">
                      <span className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">notifications</span>
                        Notifications
                      </span>
                      <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600">
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                    <div className="flex flex-col">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-500">No notifications yet</div>
                      ) : notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            markNotifRead(n.id);
                            if (n.reference_id && n.reference_type === 'disease_report') {
                              setShowNotifications(false);
                              navigate(`/case/${n.reference_id}`);
                            }
                          }}
                          className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${!n.is_read ? 'bg-blue-50/40' : ''}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                              {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 inline-block shrink-0"></span>}
                              {n.title}
                            </h4>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed line-clamp-2">{n.message}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-[10px] text-gray-400">{new Date(n.created_at).toLocaleString()}</span>
                            {n.reference_id && (
                              <span className="text-[10px] text-blue-600 font-bold">View Case →</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link to="/profile" className="text-sm font-bold text-primary hover:underline flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">account_circle</span>
                {getDisplayName()}
              </Link>
              <span className="text-outline-variant">|</span>
              <button onClick={signOut} className="text-sm text-primary font-bold hover:underline">
                {t('logout')}
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden md:flex items-center justify-center bg-primary text-on-primary font-bold text-sm px-4 py-2 rounded-full hover:opacity-90 transition-opacity">
              {t('login')}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
