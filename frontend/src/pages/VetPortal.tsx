import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { useEmergencyRealtime } from '../hooks/useEmergencyRealtime';
import { VetEmergencyPopup } from '../components/emergency/VetEmergencyPopup';
import type { EmergencyCase } from '../lib/emergencyUtils';

export const VetPortal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [reports, setReports] = useState<any[]>([]);
  const [outbreaks, setOutbreaks] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [declinedEmergencies, setDeclinedEmergencies] = useState<string[]>([]);
  const { activeEmergencies } = useEmergencyRealtime('vet', user?.id);

  // Load declined cases from local storage
  useEffect(() => {
    if (user?.id) {
      const saved = localStorage.getItem(`declined_cases_${user.id}`);
      if (saved) {
        try {
          setDeclinedEmergencies(JSON.parse(saved));
        } catch(e) {}
      }
    }
  }, [user?.id]);

  // Derive emergency states
  const incomingEmergency = activeEmergencies.find(e => 
    e.status === 'SEARCHING_VET' && 
    e.assigned_vet_id !== user?.id &&
    !declinedEmergencies.includes(e.id)
  );
  const myActiveEmergencies = activeEmergencies.filter(e => 
    e.assigned_vet_id === user?.id && 
    !['RESOLVED', 'CANCELLED', 'EXPIRED'].includes(e.status)
  );

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      // Fetch reports
      const { data: reportsData } = await supabase
        .from('disease_reports')
        .select(`
          *,
          farmer:profiles!disease_reports_farmer_id_fkey(full_name, mobile),
          animal:animals(tag_name, species)
        `)
        .order('created_at', { ascending: false });
        
      if (reportsData) setReports(reportsData);

      // Fetch active outbreaks
      const { data: outbreaksData } = await supabase
        .from('potential_outbreaks')
        .select('*')
        .in('status', ['POTENTIAL_OUTBREAK', 'ACTIVE'])
        .order('created_at', { ascending: false });

      if (outbreaksData) setOutbreaks(outbreaksData);

      // Fetch notifications
      const { data: notifData } = await supabase
        .from('notifications')
        .select('*')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);
        
      if (notifData) {
        const clearedBefore = localStorage.getItem(`cleared_notifs_${user.id}`);
        if (clearedBefore) {
          setNotifications(notifData.filter((n: any) => new Date(n.created_at) > new Date(clearedBefore)));
        } else {
          setNotifications(notifData);
        }
      }
      setLoading(false);
    };
    
    fetchData();

    // Realtime Subscriptions
    const reportSub = supabase
      .channel('public:disease_reports')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'disease_reports' }, () => {
        fetchData(); 
      })
      .subscribe();

    const notifSub = supabase
      .channel('public:notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` }, (payload) => {
        const clearedBefore = localStorage.getItem(`cleared_notifs_${user.id}`);
        if (!clearedBefore || new Date(payload.new.created_at) > new Date(clearedBefore)) {
          setNotifications(prev => [payload.new, ...prev]);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(reportSub);
      supabase.removeChannel(notifSub);
    };
  }, [user]);

  const acceptCase = async (id: string) => {
    try {
      const { error } = await supabase
        .from('disease_reports')
        .update({ status: 'in_progress', assigned_vet_id: user?.id })
        .eq('id', id);
        
      if (error) throw error;
      
      // Notify farmer
      const report = reports.find(r => r.id === id);
      if (report) {
         await supabase.from('notifications').insert([{
            recipient_id: report.farmer_id,
            sender_id: user?.id,
            type: 'case_accepted',
            title: '🩺 Veterinarian Accepted Your Case',
            message: 'A veterinarian has accepted your livestock health report.',
            reference_type: 'disease_report',
            reference_id: id
         }]);
      }
      
    } catch (e) {
      console.error(e);
      alert('Error accepting case');
    }
  };

  const markNotifRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const clearAllNotifications = async () => {
    if (!user) return;
    // Mark the current time as the "cleared before" threshold in localStorage
    localStorage.setItem(`cleared_notifs_${user.id}`, new Date().toISOString());
    setNotifications([]);
    // Optionally also mark them as read in DB
    await supabase.from('notifications').update({ is_read: true }).eq('recipient_id', user.id).eq('is_read', false);
  };

  // Emergency Actions
  const handleAcceptEmergency = async (id: string) => {
    try {
      const { error } = await supabase
        .from('emergency_cases')
        .update({ 
          status: 'ACCEPTED', 
          assigned_vet_id: user?.id,
          accepted_at: new Date().toISOString()
        })
        .eq('id', id);
        
      if (error) throw error;
    } catch (e) {
      console.error('Failed to accept emergency:', e);
      alert('Failed to accept emergency case. It may have been accepted by another vet or cancelled.');
    }
  };

  const handleDeclineEmergency = async (id: string) => {
    setDeclinedEmergencies(prev => {
      const newDeclined = [...prev, id];
      if (user?.id) {
        localStorage.setItem(`declined_cases_${user.id}`, JSON.stringify(newDeclined));
      }
      return newDeclined;
    });
    // In a real app, this would trigger backend to find next vet.
    // For MVP frontend demo, we just ignore it locally.
  };

  const handleUpdateEmergencyStatus = async (id: string, newStatus: string) => {
    try {
      const updateData: any = { status: newStatus };
      if (newStatus === 'ON_THE_WAY') updateData.accepted_at = new Date().toISOString(); // just ensuring timestamp
      if (newStatus === 'ARRIVED') updateData.arrived_at = new Date().toISOString();
      if (newStatus === 'RESOLVED') {
        updateData.resolved_at = new Date().toISOString();
        updateData.treatment_provided = 'Standard emergency protocol applied.';
      }

      await supabase.from('emergency_cases').update(updateData).eq('id', id);
    } catch (e) {
      console.error('Error updating status:', e);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="flex-grow w-full mx-auto pb-24 md:pb-12 flex flex-col gap-10">
      
      {/* Official Advisory Marquee */}
      <div className="bg-blue-50 border-l-4 border-blue-600 p-3 shadow-sm rounded-md flex justify-between items-center mt-4">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-blue-600 animate-pulse">campaign</span>
          <p className="text-sm font-semibold text-blue-900">National Animal Disease Control Programme - FMD Vaccination Drive Active.</p>
        </div>
        
        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 bg-white border border-gray-200 rounded-full shadow-sm hover:shadow-md relative transition-shadow flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-gray-700">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-100 z-50 overflow-hidden">
                <div className="p-4 border-b font-bold flex justify-between items-center bg-gray-50">
                  Notifications
                  <div className="flex items-center gap-2">
                    {notifications.length > 0 && (
                      <button onClick={clearAllNotifications} className="text-xs text-red-500 hover:text-red-700 font-bold px-2 py-1 bg-red-50 hover:bg-red-100 rounded-md transition-colors">
                        Clear All
                      </button>
                    )}
                    <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-outlined text-sm">close</span></button>
                  </div>
                </div>
                <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-sm text-gray-500">No notifications</div>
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
                    className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${!n.is_read ? 'bg-blue-50/30' : ''}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                        {!n.is_read && <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>}
                        {n.title}
                      </h4>
                    </div>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">{n.message}</p>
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
      </div>

      {/* Official Veterinarian Profile (Premium Theme) */}
      <section className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden mt-2">
        <div 
          className="w-full h-56 md:h-[350px] relative bg-cover bg-[center_30%]" 
          style={{ backgroundImage: "url('/vet_hero.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 via-blue-900/40 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-6 md:p-8">
             <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 leading-tight drop-shadow-md">
               {t('vet_dashboard')}
             </h2>
             <p className="text-blue-100 font-medium text-lg drop-shadow">
               {t('vet_dashboard_desc')}
             </p>
          </div>
        </div>
        <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-white">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center border-4 border-white shadow-md overflow-hidden shrink-0">
              <span className="material-symbols-outlined text-6xl text-blue-300">medical_services</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h2 className="text-3xl font-bold text-gray-900">Dr. {user?.user_metadata?.full_name || t('veterinarian')}</h2>
                <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-bold text-xs shadow-sm flex items-center gap-1 border border-blue-200">
                  <span className="material-symbols-outlined text-[14px]">verified</span>
                  {t('govt_authorized_vet')}
                </div>
              </div>
              <p className="text-gray-600 font-medium mb-3">{t('senior_vet_officer')}</p>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-block bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 rounded-md text-sm font-bold tracking-wide">
                  {t('license')}: VCI-{user?.id ? user.id.slice(-6).toUpperCase() : '8422'}
                </div>
              </div>
            </div>
          </div>
          
           <div className="flex flex-col gap-3 min-w-[200px] w-full md:w-auto mt-4 md:mt-0">
             <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-red-600">emergency</span>
                  <span className="text-sm font-bold text-red-800">{t('critical_cases')}</span>
                </div>
                <span className="font-black text-2xl text-red-700">
                  {reports.filter(r => r.severity === 'emergency').length + myActiveEmergencies.length}
                </span>
             </div>
          </div>
        </div>
      </section>

      {/* Area Alerts / Outbreaks */}
      {outbreaks.length > 0 && (
        <section className="mt-2">
          <div className="flex flex-col gap-4">
            {outbreaks.map(outbreak => (
              <div key={outbreak.id} className="bg-red-50 border-2 border-red-500 rounded-xl overflow-hidden shadow-lg animate-in fade-in slide-in-from-top-4">
                <div className="bg-red-600 p-3 text-white flex items-center justify-between">
                  <h3 className="font-black text-lg flex items-center gap-2 tracking-wide uppercase">
                    <span className="material-symbols-outlined animate-pulse">radar</span>
                    🚨 AREA ALERT: POTENTIAL {outbreak.disease} CLUSTER
                  </h3>
                  <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold border border-white/30">
                    Radius: {outbreak.radius_km} km
                  </span>
                </div>
                <div className="p-5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                     <div>
                        <p className="text-sm text-red-400 font-bold mb-1">Reports</p>
                        <p className="font-black text-red-900 text-2xl">{outbreak.report_count}</p>
                     </div>
                     <div>
                        <p className="text-sm text-red-400 font-bold mb-1">Risk Level</p>
                        <p className="font-bold text-red-700">{outbreak.risk_level}</p>
                     </div>
                     <div className="col-span-2">
                        <p className="text-sm text-red-400 font-bold mb-1">Location</p>
                        <p className="font-bold text-red-900">{outbreak.district || 'Unknown District'}</p>
                     </div>
                  </div>
                  
                  <div className="flex-shrink-0 flex flex-col gap-3 w-full md:w-auto">
                    <Link to="/vet/epidemiology" className="w-full md:w-48 bg-white hover:bg-red-100 text-red-700 border-2 border-red-600 font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm">
                      <span className="material-symbols-outlined">map</span> VIEW MAP
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Emergency Active Cases Queue */}
      {myActiveEmergencies.length > 0 && (
        <section className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl text-red-700 font-black flex items-center gap-2 uppercase tracking-wider">
              <span className="material-symbols-outlined text-red-600 bg-red-100 p-1.5 rounded-lg animate-pulse">campaign</span>
              🚨 ACTIVE EMERGENCY CASES
            </h3>
          </div>
          
          <div className="flex flex-col gap-4">
            {myActiveEmergencies.map(emergency => (
              <div key={emergency.id} className="bg-white border-2 border-red-500 rounded-xl overflow-hidden shadow-lg">
                <div className="bg-red-50 border-b border-red-200 p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {emergency.emergency_id}
                    </span>
                    <span className="font-bold text-red-900">{emergency.status.replace(/_/g, ' ')}</span>
                  </div>
                  <span className="text-sm text-gray-500 font-bold">
                    {new Date(emergency.created_at).toLocaleTimeString()}
                  </span>
                </div>
                
                <div className="p-5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex-1 grid grid-cols-2 gap-4">
                     <div>
                        <p className="text-sm text-gray-500 font-bold mb-1">Animal</p>
                        <p className="font-black text-gray-900">{emergency.animal_type}</p>
                     </div>
                     <div>
                        <p className="text-sm text-gray-500 font-bold mb-1">Reason</p>
                        <p className="font-bold text-red-700">{emergency.emergency_reason}</p>
                     </div>
                     <div className="col-span-2">
                        <p className="text-sm text-gray-500 font-bold mb-1">Location</p>
                        <p className="font-bold text-gray-900">{emergency.village}, {emergency.district}</p>
                     </div>
                  </div>
                  
                  <div className="flex-shrink-0 flex flex-col gap-3 w-full md:w-48">
                    {emergency.status === 'ACCEPTED' && (
                      <button onClick={() => handleUpdateEmergencyStatus(emergency.id, 'ON_THE_WAY')} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
                        <span className="material-symbols-outlined">directions_car</span> MARK ON THE WAY
                      </button>
                    )}
                    {emergency.status === 'ON_THE_WAY' && (
                      <button onClick={() => handleUpdateEmergencyStatus(emergency.id, 'ARRIVED')} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
                        <span className="material-symbols-outlined">home_health</span> MARK ARRIVED
                      </button>
                    )}
                    
                    <button onClick={() => handleUpdateEmergencyStatus(emergency.id, 'RESOLVED')} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all">
                      <span className="material-symbols-outlined">check_circle</span> MARK AS SOLVED
                    </button>
                    
                    <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2 rounded-lg flex items-center justify-center gap-2 border border-gray-300">
                      <span className="material-symbols-outlined">call</span> CALL FARMER
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Vet Quick Actions Bento Grid */}
      <section className="mb-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl text-gray-900 font-black flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-blue-600 bg-blue-50 p-1.5 rounded-lg">grid_view</span>
            {t('clinical_tools')}
          </h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {/* Card 1: Search Passport */}
          <div className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-emerald-700"></div>
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-4 border border-emerald-100">
              <span className="material-symbols-outlined text-3xl text-emerald-700">workspace_premium</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">Search Passport</span>
            <p className="text-sm text-gray-500 mb-4">Enter Animal ID to view full medical history.</p>
            <form onSubmit={(e) => {
              e.preventDefault();
              const id = new FormData(e.currentTarget).get('animal_id') as string;
              if (id) window.location.href = `/passport/${id}`;
            }} className="mt-auto flex gap-2">
              <input name="animal_id" placeholder="PR-COW-1024" className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-emerald-600" required />
              <button type="submit" className="bg-emerald-700 text-white p-2 rounded-lg hover:bg-emerald-800 transition-colors flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">search</span>
              </button>
            </form>
          </div>

          {/* Card 2 */}
          <Link to="/symptoms" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden cursor-pointer">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-blue-600"></div>
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-blue-600 group-hover:text-white transition-colors duration-300">science</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('ai_diagnostics')}</span>
            <p className="text-sm text-gray-500 flex-grow">{t('ai_diagnostics_desc')}</p>
          </Link>

          {/* Card 2 */}
          <Link to="/vet/inventory" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden cursor-pointer">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-purple-600"></div>
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-600 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-purple-600 group-hover:text-white transition-colors duration-300">medication</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('inventory')}</span>
            <p className="text-sm text-gray-500 flex-grow">{t('inventory_desc')}</p>
          </Link>

          {/* Card 3 */}
          <Link to="/farmers/network" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden cursor-pointer">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-green-700"></div>
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-600 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-green-600 group-hover:text-white transition-colors duration-300">groups</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('farmer_network')}</span>
            <p className="text-sm text-gray-500 flex-grow">{t('farmer_network_desc')}</p>
          </Link>

          {/* Card 4 */}
          <Link to="/vet/epidemiology" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden cursor-pointer">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-600"></div>
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-orange-500 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-orange-500 group-hover:text-white transition-colors duration-300">analytics</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('epidemiology')}</span>
            <p className="text-sm text-gray-500 flex-grow">{t('epidemiology_desc')}</p>
          </Link>

          {/* Card 5: Record Vaccination */}
          <Link to="/vet/vaccination/record" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden cursor-pointer">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 to-teal-600"></div>
            <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-teal-600 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-teal-600 group-hover:text-white transition-colors duration-300">vaccines</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">Record Vaccination</span>
            <p className="text-sm text-gray-500 flex-grow">Mark vaccinations as completed & issue certificates</p>
          </Link>
        </div>
      </section>

      {/* Disease Reports Feed */}
      <section>
        <h3 className="text-xl text-gray-900 mb-4 font-bold flex items-center gap-2 uppercase tracking-wide border-b-2 border-gray-200 pb-2">
          <span className="material-symbols-outlined text-blue-600">monitor_heart</span>
          {t('active_disease_reports')}
        </h3>
        
        {loading ? (
          <div className="p-8 text-center text-gray-500">{t('loading_cases')}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map(r => {
              const isEmergency = r.severity === 'emergency';
              const isHigh = r.severity === 'high';
              const isMine = r.assigned_vet_id === user?.id;
              
              return (
                <Card key={r.id} className={`${isEmergency ? 'border-red-500 bg-red-50' : isHigh ? 'border-orange-300' : ''} ${isMine ? 'ring-2 ring-blue-500' : ''} transition-all hover:shadow-md`}>
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <Badge variant={isEmergency ? 'destructive' : 'default'} className="px-3 py-1 uppercase text-[10px] tracking-wider font-bold shadow-sm">
                        {r.severity} PRIORITY
                      </Badge>
                      <span className="text-xs font-bold text-gray-500">
                        {new Date(r.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-bold mb-1 text-gray-900 leading-tight">{r.title}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {r.description}
                    </p>
                    
                    <div className="bg-white/80 p-3 rounded-lg mb-4 text-sm border border-gray-100 flex-grow shadow-sm">
                      <p className="font-bold flex items-center gap-2 mb-1 text-gray-800">
                        <span className="material-symbols-outlined text-[16px] text-gray-500">person</span> 
                        {r.farmer?.full_name || 'Farmer'}
                      </p>
                      <p className="flex items-center gap-2 text-gray-600">
                        <span className="material-symbols-outlined text-[16px] text-gray-400">pets</span> 
                        {r.animal?.tag_name} ({r.animal?.species})
                      </p>
                    </div>
                    
                    <div className="flex gap-2 mt-auto">
                      {r.status === 'open' ? (
                        <Button onClick={() => acceptCase(r.id)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 shadow-sm">
                          {t('accept_case')}
                        </Button>
                      ) : (
                        <Link to={`/case/${r.id}`} className="w-full">
                          <Button 
                            variant={isMine && r.status !== 'resolved' ? 'default' : 'outline'} 
                            className={`w-full font-bold ${isMine && r.status !== 'resolved' ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                          >
                            {isMine && r.status !== 'resolved' ? t('manage_case') : t('view_case')}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
            {reports.length === 0 && (
               <div className="col-span-full py-16 flex flex-col items-center justify-center text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                  <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">inbox</span>
                  <p>{t('no_reports_network')}</p>
               </div>
            )}
          </div>
        )}
      </section>

      {/* Incoming Emergency Popup Modal */}
      <VetEmergencyPopup 
        emergency={incomingEmergency || null} 
        onAccept={handleAcceptEmergency}
        onDecline={handleDeclineEmergency}
      />
    </div>
  );
};
