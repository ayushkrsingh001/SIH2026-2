import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Card, CardContent } from '../components/ui/Card';
import { useTranslation } from 'react-i18next';

export const FarmerNetwork = () => {
  const [farmers, setFarmers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  const safeFormatDate = (dateStr: any) => {
    if (!dateStr) return 'recently';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'recently';
      return d.toLocaleDateString();
    } catch (e) {
      return 'recently';
    }
  };

  useEffect(() => {
    fetchFarmers();

    // Subscribe to real-time profile changes
    const profilesSub = supabase
      .channel('public:profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter: "role=eq.farmer" }, (payload) => {
        // If it's an update, replace the farmer in the list
        if (payload.eventType === 'UPDATE') {
           setFarmers(prev => prev.map(f => f.id === payload.new.id ? payload.new : f));
        } else if (payload.eventType === 'INSERT') {
           setFarmers(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'DELETE') {
           setFarmers(prev => prev.filter(f => f.id !== payload.old.id));
        } else {
           fetchFarmers();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(profilesSub);
    };
  }, []);

  const fetchFarmers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, mobile, district, state, created_at')
      .eq('role', 'farmer')
      .order('created_at', { ascending: false });
    
    if (error) console.error(error);
    else setFarmers(data || []);
    setLoading(false);
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <button 
        onClick={() => window.location.href = '/vet/portal'}
        className="flex items-center gap-1 text-gray-500 hover:text-green-600 font-bold transition-colors w-fit"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        Back to Dashboard
      </button>

      <div className="flex items-center gap-3 border-b pb-4">
        <span className="material-symbols-outlined text-4xl text-green-600 bg-green-50 p-2 rounded-xl">groups</span>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">{t('farmer_network_title')}</h1>
          <p className="text-gray-500">{t('farmer_network_subtitle')}</p>
        </div>
      </div>
      
      {loading ? (
        <div className="text-center p-12 text-gray-500">{t('loading_farmer_network')}</div>
      ) : farmers.length === 0 ? (
        <div className="text-center p-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <span className="material-symbols-outlined text-5xl text-gray-300 mb-3 block">sentiment_dissatisfied</span>
          <h3 className="text-lg font-bold text-gray-700">{t('no_farmers_found')}</h3>
          <p className="text-gray-550">{t('no_farmers_msg')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {farmers.map(farmer => (
            <Card key={farmer.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-black text-xl shrink-0">
                    {farmer.full_name ? farmer.full_name.charAt(0).toUpperCase() : 'F'}
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{farmer.full_name || t('unknown_farmer')}</h3>
                    <p className="text-sm text-gray-500 mb-3">{t('joined')} {safeFormatDate(farmer.created_at)}</p>
                    
                    <div className="flex flex-col gap-2 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-gray-400">call</span>
                        {farmer.mobile || t('no_contact')}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-gray-400">location_on</span>
                        {farmer.district && farmer.state ? `${farmer.district}, ${farmer.state}` : t('location_unknown')}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
