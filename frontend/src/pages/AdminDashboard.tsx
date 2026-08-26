import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      setTimeout(() => {
        setAlerts([
          {
            id: 'mock1',
            status: 'active',
            disease: { name: 'FMD', urgency: 'high' },
            district: 'Pune',
            report_count: 5,
            radius_km: 10,
            created_at: new Date().toISOString(),
            center_location: { coordinates: [73.8567, 18.5204] }
          }
        ]);
        setLoading(false);
      }, 1000);
    };
    
    fetchAlerts();
  }, [user]);

  const activeAlerts = alerts.filter(a => a.status === 'active');

  return (
    <div className="flex flex-col gap-8 h-[calc(100vh-10rem)]">
      <div>
        <h2 className="text-3xl font-bold text-primary mb-2">Admin Command Center</h2>
        <p className="text-on-surface-variant">Monitor live disease outbreaks and coordinate regional response.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 h-full min-h-[500px]">
        {/* Outbreaks List */}
        <div className="w-full md:w-1/3 flex flex-col gap-4 overflow-y-auto pr-2">
          <h3 className="text-xl font-bold">Active Outbreaks ({activeAlerts.length})</h3>
          
          {loading ? (
            <div className="p-8 text-center text-on-surface-variant">Loading telemetry...</div>
          ) : activeAlerts.length === 0 ? (
             <div className="p-8 text-center text-on-surface-variant bg-surface-container rounded-lg">No active outbreaks detected.</div>
          ) : (
            activeAlerts.map(alert => (
              <Card key={alert.id} className="border-error-container bg-error-container/10">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="destructive" className="animate-pulse">ACTIVE OUTBREAK</Badge>
                    <span className="text-xs font-bold">{new Date(alert.created_at).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-bold text-lg">{alert.disease?.name}</h4>
                  <p className="text-sm text-on-surface-variant mt-1 mb-2">District: {alert.district}</p>
                  
                  <div className="flex justify-between items-center bg-surface-bright p-2 rounded border border-outline-variant text-sm">
                    <span className="font-bold">Reports: {alert.report_count}</span>
                    <span className="text-error font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">radar</span>
                      {alert.radius_km}km Radius
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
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
              let lat = 19.7515;
              let lng = 75.7139;
              if (alert.center_location?.coordinates) {
                lng = alert.center_location.coordinates[0];
                lat = alert.center_location.coordinates[1];
              } else if (typeof alert.center_location === 'string') {
                const match = alert.center_location.match(/POINT\(([^ ]+) ([^ ]+)\)/);
                if (match) {
                  lng = parseFloat(match[1]);
                  lat = parseFloat(match[2]);
                }
              }
              
              return (
                <React.Fragment key={alert.id}>
                  <Marker position={[lat, lng]}>
                    <Popup>
                      <strong>{alert.disease?.name} Outbreak</strong><br/>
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
          </MapContainer>
        </div>
      </div>
    </div>
  );
};
