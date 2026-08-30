import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { useEmergencyRealtime } from '../hooks/useEmergencyRealtime';
import { supabase } from '../lib/supabaseClient';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon path issues in React
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [animals, setAnimals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();
  const { activeEmergencies } = useEmergencyRealtime('admin');

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('potential_outbreaks')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (error) throw error;
        if (data) {
          setAlerts(data);
        }
      } catch (err) {
        console.error("Failed to fetch outbreaks:", err);
      } finally {
        setLoading(false);
      }
    };
    
    const fetchAnimals = async () => {
      try {
        const { data } = await supabase.from('animals').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(50);
        if (data) setAnimals(data);
      } catch(e) {
        console.error(e);
      }
    };

    fetchAlerts();
    fetchAnimals();

    // Subscribe to realtime updates
    const subscription = supabase
      .channel('public:potential_outbreaks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'potential_outbreaks' }, (payload: any) => {
        fetchAlerts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [user]);

  const activeAlerts = alerts.filter(a => ['active', 'ACTIVE', 'POTENTIAL_OUTBREAK'].includes(a.status));

  return (
    <div className="flex flex-col gap-8 h-[calc(100vh-10rem)]">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-4xl text-amber-500 bg-amber-500/10 p-2 rounded-xl border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.2)]">admin_panel_settings</span>
        <div className="flex flex-col">
          <h1 className="text-3xl font-black text-white tracking-tight leading-tight">{t('admin_command_center')}</h1>
          <p className="text-gray-400 font-medium text-sm">{t('admin_subtitle')}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mb-2">
        <div className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-sm">
          <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
          {animals.filter(a => a.passport_status === 'ACTIVE').length} Active Passports
        </div>
        <div className="bg-blue-500/20 border border-blue-500/30 text-blue-600 px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-sm">
          <span className="material-symbols-outlined text-[20px]">pets</span>
          {animals.length} Total Animals Registered
        </div>
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
          <span className="material-symbols-outlined text-[20px]">warning</span>
          {activeAlerts.length} {t('active_outbreaks')}
        </div>
        <div className="bg-orange-500/20 border border-orange-500/30 text-orange-400 px-4 py-2 rounded-lg font-bold flex items-center gap-2 animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.2)]">
          <span className="material-symbols-outlined text-[20px]">emergency</span>
          {activeEmergencies.length} Active SOS Cases
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 h-full min-h-[500px]">
        {/* Outbreaks List */}
        <div className="w-full md:w-1/3 flex flex-col gap-4 overflow-y-auto pr-2">
          <h3 className="text-xl font-bold">{t('active_outbreaks')} ({activeAlerts.length})</h3>
          
          {loading ? (
            <div className="p-8 text-center text-on-surface-variant bg-surface-container rounded-lg">{t('loading_telemetry')}</div>
          ) : activeAlerts.length === 0 ? (
             <div className="p-8 text-center text-on-surface-variant bg-surface-container rounded-lg">{t('no_active_outbreaks')}</div>
          ) : (
            activeAlerts.map(alert => (
              <Card key={alert.id} className="border-error-container bg-error-container/10">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="destructive" className="animate-pulse">{alert.status === 'POTENTIAL_OUTBREAK' ? 'POTENTIAL OUTBREAK' : t('active_outbreak_badge')}</Badge>
                    <span className="text-xs font-bold">{new Date(alert.created_at).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-bold text-lg">{alert.disease}</h4>
                  <p className="text-sm text-on-surface-variant mt-1 mb-2">{t('district')}: {alert.district || 'Unknown'}</p>
                  
                  <div className="flex justify-between items-center bg-surface-bright p-2 rounded border border-outline-variant text-sm">
                    <span className="font-bold">{t('reports')}: {alert.report_count}</span>
                    <span className="text-error font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">radar</span>
                      {alert.radius_km}km {t('radius')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}

          {/* SOS Emergencies List */}
          {activeEmergencies.length > 0 && (
            <>
              <h3 className="text-xl font-bold mt-4 text-orange-400 flex items-center gap-2">
                 <span className="material-symbols-outlined">campaign</span> LIVE SOS
              </h3>
              {activeEmergencies.map(sos => (
                <Card key={sos.id} className="border-orange-500 bg-orange-900/20">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="destructive" className="bg-orange-500">{sos.status.replace(/_/g, ' ')}</Badge>
                      <span className="text-xs font-bold text-gray-400">{new Date(sos.created_at).toLocaleTimeString()}</span>
                    </div>
                    <h4 className="font-bold text-lg text-white">{sos.animal_type} - {sos.emergency_reason}</h4>
                    <p className="text-sm text-gray-400 mt-1 mb-2">Location: {sos.village}, {sos.district}</p>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </div>

        {/* Heatmap (Clustered Map) */}
        <div className="w-full md:w-2/3 bg-surface-container rounded-xl overflow-hidden shadow-sm border border-outline-variant relative z-0">
          <MapContainer center={[19.7515, 75.7139]} zoom={6} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {activeAlerts.map(alert => {
              let lat = alert.center_latitude || 19.7515;
              let lng = alert.center_longitude || 75.7139;
              
              return (
                <React.Fragment key={alert.id}>
                  <Marker position={[lat, lng]}>
                    <Popup>
                      <strong>{alert.disease}</strong><br/>
                      {alert.district} District<br/>
                      {alert.report_count} Reports
                    </Popup>
                  </Marker>
                  <Circle 
                    center={[lat, lng]} 
                    radius={alert.radius_km * 1000} 
                    pathOptions={{ color: 'red', fillColor: '#ba1a1a', fillOpacity: 0.3 }} 
                  />
                </React.Fragment>
              )
            })}

            {/* Emergency SOS Markers */}
            {activeEmergencies.map(sos => {
              if (!sos.latitude || !sos.longitude) return null;
              
              // Custom red pulsing circle for emergency
              return (
                <React.Fragment key={sos.id}>
                  <Marker position={[sos.latitude, sos.longitude]}>
                    <Popup>
                      <strong>🚨 SOS EMERGENCY</strong><br/>
                      Case: {sos.emergency_id}<br/>
                      Animal: {sos.animal_type}<br/>
                      Reason: {sos.emergency_reason}<br/>
                      Status: {sos.status.replace(/_/g, ' ')}
                    </Popup>
                  </Marker>
                  <Circle 
                    center={[sos.latitude, sos.longitude]} 
                    radius={3000} 
                    pathOptions={{ color: '#ff6b6b', fillColor: '#ff0000', fillOpacity: 0.5, weight: 3, dashArray: '5, 10' }} 
                  />
                </React.Fragment>
              )
            })}
          </MapContainer>
        </div>
      </div>

      {/* Animal Management Table */}
      <div className="bg-surface-container rounded-xl shadow-sm border border-outline-variant p-6 mt-4">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-600">manage_search</span>
          Animal Passport Management
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-bright text-on-surface-variant text-sm uppercase tracking-wide border-b border-outline-variant">
                <th className="py-3 px-4 font-bold">Animal ID</th>
                <th className="py-3 px-4 font-bold">Name & Species</th>
                <th className="py-3 px-4 font-bold">Farmer</th>
                <th className="py-3 px-4 font-bold">Health</th>
                <th className="py-3 px-4 font-bold">Passport Status</th>
                <th className="py-3 px-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {animals.map(animal => (
                <tr key={animal.id} className="border-b border-outline-variant hover:bg-surface-bright transition-colors">
                  <td className="py-3 px-4 font-mono text-sm font-bold">{animal.animal_id}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold">{animal.tag_name}</span>
                    <span className="text-xs text-on-surface-variant block">{animal.species} • {animal.breed}</span>
                  </td>
                  <td className="py-3 px-4 text-sm">{animal.profiles?.full_name || 'Unknown'}</td>
                  <td className="py-3 px-4 text-sm font-bold">
                    <span className={`px-2 py-1 rounded text-xs ${animal.health === 'Healthy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{animal.health}</span>
                  </td>
                  <td className="py-3 px-4 text-sm font-bold">
                    <span className={`px-2 py-1 rounded text-xs ${animal.passport_status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-800'}`}>{animal.passport_status || 'ACTIVE'}</span>
                  </td>
                  <td className="py-3 px-4">
                    <a href={`/passport/${animal.animal_id}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-blue-600 hover:underline">View Passport</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
