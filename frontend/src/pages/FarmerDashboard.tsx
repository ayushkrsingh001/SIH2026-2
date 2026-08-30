import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { useEmergencyRealtime } from '../hooks/useEmergencyRealtime';
import { EmergencySOSModal } from '../components/emergency/EmergencySOSModal';
import QRCode from 'react-qr-code';

export const FarmerDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [animals, setAnimals] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [qrModalAnimal, setQrModalAnimal] = useState<any>(null);
  const { activeEmergencies, loading: emergencyLoading } = useEmergencyRealtime('farmer', user?.id);
  const [nearbyOutbreak, setNearbyOutbreak] = useState<any>(null);
  const [realWeather, setRealWeather] = useState<{msg: string, icon: string, location?: string} | null>(null);

  const activeEmergency = activeEmergencies.length > 0 ? activeEmergencies[0] : null;
  const [emergencyTimer, setEmergencyTimer] = useState<number | null>(null);

  // Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  useEffect(() => {
    if (activeEmergency?.status === 'SEARCHING_VET' && activeEmergency.created_at) {
      const checkTime = async () => {
        const createdTime = new Date(activeEmergency.created_at).getTime();
        const now = new Date().getTime();
        const diffSeconds = Math.floor((now - createdTime) / 1000);
        const remaining = 30 - diffSeconds;
        
        if (remaining <= 0) {
          setEmergencyTimer(0);
          try {
            await supabase.from('emergency_cases')
              .update({ status: 'EXPIRED' })
              .eq('id', activeEmergency.id);
          } catch (error) {
            console.error("Failed to expire emergency", error);
          }
        } else {
          setEmergencyTimer(remaining);
        }
      };

      checkTime();
      const interval = setInterval(checkTime, 1000);
      return () => clearInterval(interval);
    } else {
      setEmergencyTimer(null);
    }
  }, [activeEmergency]);

  // Fetch real animals and outbreaks
  useEffect(() => {
    const fetchAnimals = async () => {
      if (!user || (user as any).id === 'demo-user-123') return;
      try {
        const { data, error } = await supabase.from('animals').select('*, profiles(full_name, mobile, village, district)').eq('owner_id', user.id);
        if (error) throw error;
        if (data && data.length > 0) {
          const formattedAnimals = data.map((dbAnimal: any) => ({
            id: dbAnimal.id,
            animal_id: dbAnimal.animal_id || dbAnimal.id,
            display_id: dbAnimal.animal_id || `PR-${dbAnimal.species.toUpperCase().substring(0,3)}-${dbAnimal.id.substring(0,4).toUpperCase()}`,
            name: dbAnimal.tag_name,
            species: dbAnimal.species.charAt(0).toUpperCase() + dbAnimal.species.slice(1),
            breed: dbAnimal.breed || 'Local',
            age: dbAnimal.age_months / 12,
            health: dbAnimal.health || 'Healthy',
            icon: dbAnimal.species.toLowerCase() === 'cow' ? 'cruelty_free' : 'pets',
            color: dbAnimal.color,
            sex: dbAnimal.sex,
            owner_name: dbAnimal.profiles?.full_name || 'Unknown',
            owner_mobile: dbAnimal.profiles?.mobile || 'N/A',
            owner_location: dbAnimal.profiles ? `${dbAnimal.profiles.village}, ${dbAnimal.profiles.district}` : 'N/A'
          }));
          setAnimals(formattedAnimals); 
        }
      } catch (error) {
        console.error("Error fetching from Supabase:", error);
      }
    };

    const fetchReports = async () => {
      if (!user || (user as any).id === 'demo-user-123') return;
      try {
        const { data, error } = await supabase.from('disease_reports').select('*, profiles(full_name)').eq('farmer_id', user.id).order('created_at', { ascending: false });
        if (data) setReports(data);
      } catch (err) {
        console.error(err);
      }
    };

    const checkForOutbreaks = async () => {
      try {
        // First get active outbreaks
        const { data: outbreaks } = await supabase
          .from('potential_outbreaks')
          .select('*')
          .in('status', ['POTENTIAL_OUTBREAK', 'ACTIVE'])
          .order('created_at', { ascending: false });

        if (outbreaks && outbreaks.length > 0) {
          // Check if farmer themselves reported this recently
          const findApplicableOutbreak = (userLat: number, userLon: number) => {
             for (const outbreak of outbreaks) {
                // Ignore if farmer has reported this same disease recently (last 48 hours)
                const hasReportedThis = reports.some(r => 
                  r.disease_name === outbreak.disease && 
                  (new Date().getTime() - new Date(r.created_at).getTime() < 48 * 60 * 60 * 1000)
                );
                
                if (hasReportedThis) continue;

                const distance = calculateDistance(userLat, userLon, outbreak.center_latitude, outbreak.center_longitude);
                if (distance <= outbreak.radius_km + 5) {
                  setNearbyOutbreak({ ...outbreak, distance: distance.toFixed(1) });
                  break;
                }
             }
          };

          // Get farmer location
          navigator.geolocation.getCurrentPosition((position) => {
            const { latitude, longitude } = position.coords;
            findApplicableOutbreak(latitude, longitude);
          }, (err) => {
            console.warn("Could not get location for outbreak checking", err);
            // Fallback: check profile location
            const fetchProfileLoc = async () => {
               if (!user) return;
               const { data: profile } = await supabase.from('profiles').select('latitude, longitude').eq('id', user.id).single();
               if (profile && profile.latitude) {
                 findApplicableOutbreak(profile.latitude, profile.longitude);
               }
            };
            fetchProfileLoc();
          });
        }
      } catch (e) {
        console.error("Error checking outbreaks", e);
      }
    };

    fetchAnimals();
    fetchReports();
    // Delay checkForOutbreaks slightly to ensure reports state is populated
    setTimeout(checkForOutbreaks, 500);
  }, [user, reports.length]); // Re-run when reports are fetched
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('dismissedOutbreaks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Fetch Real-time Weather & Location
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // 1. Reverse Geocoding for accurate location name
          let locationName = "Local Area";
          try {
            const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
            const geoData = await geoRes.json();
            locationName = geoData.locality || geoData.city || geoData.principalSubdivision || "Local Area";
          } catch(e) {
            console.warn("Could not fetch location name");
          }

          // 2. Fetch Weather Data
          const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
          const data = await res.json();
          if (data && data.current_weather) {
            const temp = data.current_weather.temperature;
            const code = data.current_weather.weathercode;
            let condition = 'Clear';
            let icon = 'light_mode';
            
            if (code >= 1 && code <= 3) { condition = 'Partly Cloudy'; icon = 'partly_cloudy_day'; }
            else if (code >= 45 && code <= 48) { condition = 'Foggy'; icon = 'foggy'; }
            else if (code >= 51 && code <= 67) { condition = 'Rainy'; icon = 'rainy'; }
            else if (code >= 71 && code <= 77) { condition = 'Snow'; icon = 'ac_unit'; }
            else if (code >= 80 && code <= 82) { condition = 'Heavy Rain'; icon = 'thunderstorm'; }
            else if (code >= 95) { condition = 'Thunderstorm'; icon = 'thunderstorm'; }

            let alertMsg = `${temp}°C, ${condition}. Good conditions for livestock.`;
            if (code >= 80 || code >= 95) {
               alertMsg = `Heavy Rain & Thunderstorm (${temp}°C). Secure livestock!`;
            } else if (code >= 51 && code <= 67) {
               alertMsg = `Rain expected (${temp}°C). Keep livestock in dry shelters.`;
            } else if (temp > 35) {
               alertMsg = `High temp (${temp}°C). Ensure adequate water and shade!`;
               icon = 'local_fire_department';
            } else if (temp < 10) {
               alertMsg = `Cold temp (${temp}°C). Provide warm bedding.`;
               icon = 'ac_unit';
            }

            setRealWeather({ msg: alertMsg, icon, location: locationName });
          }
        } catch (e) {
          console.error("Weather fetch error", e);
        }
      }, () => {
         console.warn("Geolocation denied for weather");
      });
    }
  }, []);

  const handleDismissAlert = () => {
    if (nearbyOutbreak?.id) {
      const newDismissed = [...dismissedAlerts, nearbyOutbreak.id];
      setDismissedAlerts(newDismissed);
      localStorage.setItem('dismissedOutbreaks', JSON.stringify(newDismissed));
    }
  };
  const handleAddAnimal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const speciesInput = formData.get('species') as string;
    const dbSpecies = speciesInput.toLowerCase();
    
    const tempId = Date.now().toString();
    const newLocalAnimal: any = {
      id: tempId,
      animal_id: tempId,
      display_id: `PR-${dbSpecies.toUpperCase().substring(0,3)}-${tempId.substring(tempId.length - 4)}`,
      name: formData.get('name') as string,
      species: speciesInput,
      breed: formData.get('breed') as string,
      age: Number(formData.get('age')),
      health: 'Healthy',
      icon: speciesInput === 'Cow' ? 'cruelty_free' : 'pets',
      color: formData.get('color') as string,
      sex: formData.get('sex') as string
    };

    if (user && (user as any).id !== 'demo-user-123') {
      const dbPayload = {
        owner_id: user.id,
        tag_name: newLocalAnimal.name,
        species: dbSpecies,
        breed: newLocalAnimal.breed,
        age_months: Math.round(newLocalAnimal.age * 12),
        color: newLocalAnimal.color,
        sex: newLocalAnimal.sex,
        created_at: new Date().toISOString()
      };
      
      try {
        const { data, error } = await supabase.from('animals').insert([dbPayload]).select('id, animal_id').single();
        if (error) throw error;
        if (data) {
          newLocalAnimal.id = data.id;
          if (data.animal_id) newLocalAnimal.animal_id = data.animal_id;
        }
      } catch (error) {
        console.error("Failed to save to Supabase:", error);
      }
    }

    setAnimals([newLocalAnimal, ...animals]);
    setIsModalOpen(false);
  };

  return (
    <div className="flex-grow w-full mx-auto pb-24 md:pb-12 flex flex-col gap-10">
      
      {/* Disease Alert Near You Section */}
      {nearbyOutbreak && !dismissedAlerts.includes(nearbyOutbreak.id) && (
        <section className="mt-4 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl text-red-700 font-black flex items-center gap-2 uppercase tracking-wider">
              <span className="material-symbols-outlined text-red-600 bg-red-100 p-1.5 rounded-lg animate-pulse">warning</span>
              {t('early_warning_system', 'Early Warning System')}
            </h3>
          </div>
          <div className="bg-red-50 border border-red-500 shadow-lg rounded-xl overflow-hidden relative">
            <div className="bg-red-600 p-3 text-white flex items-center justify-between">
              <h3 className="font-black text-lg flex items-center gap-2 tracking-wide uppercase">
                <span className="material-symbols-outlined animate-pulse">radar</span>
                🚨 DISEASE ALERT NEAR YOU
              </h3>
              <div className="flex items-center gap-3">
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold border border-white/30">
                  Risk: {nearbyOutbreak.risk_level}
                </span>
                <button 
                  onClick={handleDismissAlert} 
                  className="bg-red-800/50 hover:bg-red-800 p-1 rounded-full flex items-center justify-center transition-colors shadow-sm"
                  title="Dismiss Alert"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-red-900 font-medium text-lg mb-4">
                Multiple suspected cases of <strong>{nearbyOutbreak.disease}</strong> have been reported near your area.
                <br/><span className="text-sm text-red-700">Approximate distance: {nearbyOutbreak.distance} km</span>
              </p>
              
              <div className="bg-white rounded-lg p-4 border border-red-100 mb-5">
                <h4 className="font-bold text-red-800 mb-2">Protect your animals:</h4>
                <ul className="text-sm text-gray-700 space-y-2 font-medium">
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-green-600 text-[18px]">check_circle</span> Avoid unnecessary animal movement</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-green-600 text-[18px]">check_circle</span> Separate visibly sick animals</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-green-600 text-[18px]">check_circle</span> Monitor animals for symptoms</li>
                  <li className="flex items-center gap-2"><span className="material-symbols-outlined text-green-600 text-[18px]">check_circle</span> Contact a veterinarian if symptoms appear</li>
                </ul>
              </div>
              
              <div className="flex flex-col md:flex-row gap-3">
                <Link to={`/symptoms`} className="flex-1 bg-red-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-red-700 shadow-sm transition-colors border-b-4 border-red-800 active:border-b-0 active:translate-y-1">
                  <span className="material-symbols-outlined text-[20px]">monitor_heart</span>
                  CHECK MY ANIMAL
                </Link>
                <Link to="/vets/network" className="flex-1 bg-white text-red-700 border-2 border-red-600 font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-red-50 transition-colors shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">local_hospital</span>
                  FIND NEAREST VET
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Official Advisory Marquee */}
      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 shadow-sm rounded-md flex items-center gap-3 mt-4">
        <span className="material-symbols-outlined text-yellow-600 animate-pulse">campaign</span>
        <p className="text-sm font-semibold text-yellow-800">{t('advisory')}</p>
      </div>

      {/* Official Farmer Profile (Government Theme) */}
      <section className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden mt-2">
        <div 
          className="w-full h-64 md:h-72 lg:h-80 relative bg-cover bg-[center_70%]" 
          style={{ backgroundImage: "url('/hero-bg.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-6 md:p-8 lg:p-10 w-full md:w-2/3">
             <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-2 leading-tight drop-shadow-xl">
               Healthy Animals. Secure Livelihoods.
             </h2>
             <p className="text-white/90 font-medium text-lg lg:text-xl drop-shadow-md">
               {t('hero_subtitle')}
             </p>
          </div>
        </div>
        <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative bg-white">
          <div className="absolute top-0 right-0 bg-green-100 text-green-800 px-4 py-1 rounded-bl-lg font-bold text-xs shadow-sm flex items-center gap-1 border-b border-l border-green-200">
            <span className="material-symbols-outlined text-[14px]">verified_user</span>
            {t('aadhar_linked')}
          </div>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center border-4 border-white shadow-md overflow-hidden shrink-0">
              <span className="material-symbols-outlined text-6xl text-gray-400">person</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-1">{t('farmer_dashboard')}</h2>
              <p className="text-gray-600 font-medium mb-3">{t('manage_livestock')}</p>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-block bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 rounded-md text-sm font-bold tracking-wide">
                  {t('kisan_id')}: {user?.id && user.id !== 'demo-user-123' ? `IN-${user.id.slice(-6).toUpperCase()}` : 'MH-8422'}
                </div>
                <Link to="/profile" className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm">
                  <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                  {t('my_account')}
                </Link>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-3 min-w-[200px]">
             <div className={`border p-3 rounded-lg flex items-center gap-3 ${realWeather?.icon === 'thunderstorm' || realWeather?.icon === 'local_fire_department' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-orange-50 border-orange-200 text-orange-800'}`}>
                <span className="material-symbols-outlined font-black text-2xl">
                  {realWeather ? realWeather.icon : 'location_on'}
                </span>
                <div className="flex flex-col">
                  {realWeather?.location && <span className="text-[9px] font-black opacity-70 mb-0.5 tracking-widest uppercase flex items-center gap-1"><span className="material-symbols-outlined text-[10px]">pin_drop</span> {realWeather.location}</span>}
                  <p className="text-[11px] font-bold uppercase tracking-wider leading-tight">
                    {realWeather ? realWeather.msg : 'Fetching local weather data...'}
                  </p>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Primary Actions (Government Action Panel) */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <span className="material-symbols-outlined text-3xl text-gray-400">inventory_2</span>
             <div>
                <h3 className="font-bold text-lg text-gray-800">{t('livestock_registry')}</h3>
                <p className="text-xs text-gray-500">{t('nadcp')}</p>
             </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#004c22] text-white font-bold px-6 py-2.5 rounded hover:bg-[#003818] transition-colors shadow-sm flex items-center gap-2 border-b-4 border-[#002a12] active:border-b-0 active:translate-y-1 w-full md:w-auto justify-center"
          >
            <span className="material-symbols-outlined text-lg">add_circle</span>
            {t('register_animal')}
          </button>
      </section>

      {/* EMERGENCY SOS SECTION */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          {activeEmergency ? (
             <div className="w-full">
               <div className="bg-red-50 border-2 border-red-500 rounded-xl p-5 w-full flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-red-200 pb-3">
                    <h3 className="text-red-700 font-black text-xl flex items-center gap-2 uppercase">
                      <span className="material-symbols-outlined text-2xl animate-pulse">emergency</span>
                      Active Emergency
                    </h3>
                    <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm">
                      {activeEmergency.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div>
                      <p className="text-red-900 font-bold mb-1">Animal: <span className="font-medium">{activeEmergency.animal_type}</span></p>
                      <p className="text-red-900 font-bold">Reason: <span className="font-medium">{activeEmergency.emergency_reason}</span></p>
                    </div>
                    <div className="flex flex-col gap-2 min-w-[200px]">
                      {activeEmergency.status === 'SEARCHING_VET' && (
                        <div className="flex flex-col gap-3 text-red-800 font-bold text-sm bg-white p-4 rounded-xl border border-red-200 shadow-sm">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined animate-spin text-red-600">sync</span>
                              Searching for Veterinary Officer...
                            </div>
                            {emergencyTimer !== null && emergencyTimer > 0 && (
                              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-700 px-3 py-1.5 rounded-full shadow-sm">
                                <span className="material-symbols-outlined text-[16px] animate-pulse">timer</span>
                                <span className="font-mono text-sm">{emergencyTimer}s left</span>
                              </div>
                            )}
                          </div>
                          {emergencyTimer !== null && emergencyTimer > 0 && (
                            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                               <div 
                                 className="bg-red-500 h-1.5 rounded-full transition-all duration-1000 ease-linear" 
                                 style={{ width: `${(emergencyTimer / 30) * 100}%` }}
                               ></div>
                            </div>
                          )}
                        </div>
                      )}
                      {['ACCEPTED', 'ON_THE_WAY', 'ARRIVED'].includes(activeEmergency.status) && (
                        <div className="flex flex-col gap-2 text-green-800 font-bold text-sm bg-green-50 p-3 rounded-lg border border-green-200 shadow-sm">
                          <div className="flex items-center gap-2">
                             <span className="material-symbols-outlined text-green-600">check_circle</span>
                             Veterinary Officer Found
                          </div>
                          {activeEmergency.status === 'ON_THE_WAY' && (
                            <div className="flex items-center gap-2 text-blue-700 bg-blue-50 p-2 rounded">
                               <span className="material-symbols-outlined">directions_car</span>
                               Doctor is on the way
                            </div>
                          )}
                          {activeEmergency.status === 'ARRIVED' && (
                            <div className="flex items-center gap-2 text-[#004c22] bg-white p-2 rounded border border-green-300">
                               <span className="material-symbols-outlined">home_health</span>
                               Doctor has arrived
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
               </div>
             </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center border border-red-200">
                   <span className="material-symbols-outlined text-3xl text-red-600">emergency</span>
                 </div>
                 <div>
                    <h3 className="font-black text-xl text-red-600">{t('emergency_sos')}</h3>
                    <p className="text-xs text-red-500 font-bold">{t('emergency_sos_subtitle')}</p>
                 </div>
              </div>
              <button 
                onClick={() => setIsSOSModalOpen(true)}
                className="bg-red-600 text-white font-black text-lg px-8 py-4 rounded-xl hover:bg-red-700 shadow-lg shadow-red-500/40 flex items-center gap-2 border-b-4 border-red-800 active:border-b-0 active:translate-y-1 w-full md:w-auto justify-center transition-all"
              >
                <span className="material-symbols-outlined">campaign</span>
                {t('emergency_sos_btn')}
              </button>
            </>
          )}
      </section>

      {/* Quick Actions Bento Grid */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl text-[#004c22] font-black flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[#004c22] bg-green-50 p-2 rounded-lg border border-green-100">grid_view</span>
            {t('eservices')}
          </h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: AI Symptom Checker */}
          <Link to="/symptoms" className="group bg-white rounded-xl p-6 flex flex-col hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-blue-700 relative overflow-hidden h-full shadow-sm">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-700"></div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-5 border border-blue-100 group-hover:bg-blue-700 transition-colors duration-300">
              <span className="material-symbols-outlined text-2xl text-blue-700 group-hover:text-white transition-colors duration-300">monitor_heart</span>
            </div>
            <span className="font-black text-gray-900 text-lg mb-2 leading-tight">{t('check_health')}</span>
            <p className="text-sm text-gray-600 flex-grow mb-6">{t('symptom_checker_desc')}</p>
            <div className="mt-auto flex items-center text-blue-700 text-sm font-bold bg-blue-50/50 p-2.5 rounded-lg group-hover:bg-blue-50 transition-colors">
              {t('launch')} <span className="material-symbols-outlined text-sm ml-auto font-bold group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </Link>

          {/* Card 2: Find a Vet */}
          <Link to="/vets/network" className="group bg-white rounded-xl p-6 flex flex-col hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-teal-700 relative overflow-hidden h-full shadow-sm">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-teal-700"></div>
            <div className="w-12 h-12 bg-teal-50 rounded-lg flex items-center justify-center mb-5 border border-teal-100 group-hover:bg-teal-700 transition-colors duration-300">
              <span className="material-symbols-outlined text-2xl text-teal-700 group-hover:text-white transition-colors duration-300">local_hospital</span>
            </div>
            <span className="font-black text-gray-900 text-lg mb-2 leading-tight">{t('find_vet')}</span>
            <p className="text-sm text-gray-600 flex-grow mb-6">{t('find_vet_desc')}</p>
            <div className="mt-auto flex items-center text-teal-700 text-sm font-bold bg-teal-50/50 p-2.5 rounded-lg group-hover:bg-teal-50 transition-colors">
              {t('connect')} <span className="material-symbols-outlined text-sm ml-auto font-bold group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </Link>

          {/* Card 3: Report Disease Outbreak */}
          <Link to="/report/new" className="group bg-white rounded-xl p-6 flex flex-col hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-red-700 relative overflow-hidden h-full shadow-sm">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-red-700"></div>
            <div className="absolute top-5 right-5 bg-red-50 text-red-700 px-3 py-1 rounded-full font-bold text-[11px] uppercase shadow-sm flex items-center gap-1.5 border border-red-200">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
              {t('urgent')}
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center mb-5 border border-red-100 group-hover:bg-red-700 transition-colors duration-300">
              <span className="material-symbols-outlined text-2xl text-red-700 group-hover:text-white transition-colors duration-300">warning</span>
            </div>
            <span className="font-black text-gray-900 text-lg mb-2 leading-tight pr-16">{t('report_outbreak')}</span>
            <p className="text-sm text-gray-600 flex-grow mb-6">{t('report_outbreak_desc')}</p>
            <div className="mt-auto flex items-center text-red-700 text-sm font-bold bg-red-50/50 p-2.5 rounded-lg group-hover:bg-red-50 transition-colors">
              {t('report_now')} <span className="material-symbols-outlined text-sm ml-auto font-bold group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </Link>

          {/* Card 4: Vaccinations */}
          <Link to="/vaccinations" className="group bg-white rounded-xl p-6 flex flex-col hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-[#f97316] relative overflow-hidden h-full shadow-sm">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#f97316]"></div>
            <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center mb-5 border border-orange-100 group-hover:bg-[#f97316] transition-colors duration-300">
              <span className="material-symbols-outlined text-2xl text-[#f97316] group-hover:text-white transition-colors duration-300">vaccines</span>
            </div>
            <span className="font-black text-gray-900 text-lg mb-2 leading-tight">{t('vaccinations')}</span>
            <p className="text-sm text-gray-600 flex-grow mb-6">{t('vaccinations_desc')}</p>
            <div className="mt-auto flex items-center text-[#f97316] text-sm font-bold bg-orange-50/50 p-2.5 rounded-lg group-hover:bg-orange-50 transition-colors">
              {t('view_schedule')} <span className="material-symbols-outlined text-sm ml-auto font-bold group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </Link>
        </div>
      </section>

      {/* My Livestock Section */}
      <section>
        <div className="flex items-center justify-between mb-4 border-b-2 border-gray-200 pb-2">
          <h3 className="text-xl text-gray-900 font-bold flex items-center gap-2 uppercase tracking-wide">
            <span className="material-symbols-outlined text-[#004c22]">list_alt</span>
            {t('my_livestock')}
          </h3>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#004c22] text-white text-sm font-bold py-1.5 px-4 rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-1 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add Animal
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {animals.map((animal) => (
            <div key={animal.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="bg-gradient-to-r from-emerald-50 to-white p-4 border-b border-gray-100 flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center border border-emerald-200 shrink-0">
                    <span className="material-symbols-outlined text-emerald-700">{animal.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 text-lg leading-none mb-1">{animal.name}</h4>
                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{animal.display_id || animal.animal_id}</span>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold border ${animal.health === 'Healthy' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                  {animal.health}
                </span>
              </div>
              
              <div className="p-4 bg-white grid grid-cols-2 gap-y-3 gap-x-2 text-sm">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Species</p>
                  <p className="font-bold text-gray-800">{animal.species}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Breed</p>
                  <p className="font-bold text-gray-800">{animal.breed}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Age</p>
                  <p className="font-bold text-gray-800">{animal.age} Years</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Sex</p>
                  <p className="font-bold text-gray-800">{animal.sex || '-'}</p>
                </div>
              </div>
              
              <div className="p-3 bg-gray-50 border-t border-gray-100 flex gap-2">
                <Link to={`/passport/${animal.animal_id}`} className="flex-1 bg-white text-emerald-700 border border-emerald-200 font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 hover:bg-emerald-50 transition-colors text-sm shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
                  Passport
                </Link>
                <button onClick={() => setQrModalAnimal(animal)} className="flex-1 bg-emerald-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 hover:bg-emerald-800 transition-colors text-sm shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                  Show QR
                </button>
              </div>
            </div>
          ))}
          
          {animals.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">pets</span>
              <p className="text-gray-500 font-bold">{t('no_animals_registered')}</p>
              <button onClick={() => setIsModalOpen(true)} className="mt-4 text-emerald-600 font-bold hover:underline">Register your first animal</button>
            </div>
          )}
        </div>
      </section>

      {/* My Health Reports Section */}
      <section>
        <h3 className="text-2xl text-gray-900 mb-6 font-black flex items-center gap-3 tracking-wide border-b-4 border-[#004c22] pb-3">
          <span className="material-symbols-outlined text-[#004c22] bg-green-50 p-2 rounded-xl shadow-sm">medical_information</span>
          {t('my_health_reports', 'My Health Reports')}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report) => {
            const statusMap: Record<string, {color: string, label: string}> = {
              open: { color: 'bg-yellow-100 text-yellow-800', label: t('status_open') },
              viewed: { color: 'bg-blue-100 text-blue-800', label: t('status_viewed') },
              contacted: { color: 'bg-purple-100 text-purple-800', label: t('status_contacted') },
              in_progress: { color: 'bg-blue-100 text-blue-800', label: t('status_in_progress') },
              resolved: { color: 'bg-green-100 text-green-800', label: t('status_resolved') },
              closed: { color: 'bg-gray-100 text-gray-800', label: t('status_closed') }
            };
            const st = statusMap[report.status] || statusMap['open'];
            
            return (
              <div key={report.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-gray-900 line-clamp-1">{report.title || report.disease_name || t('health_report')}</h4>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${st.color}`}>
                    {st.label}
                  </span>
                </div>
                
                <div className="text-sm text-gray-500 line-clamp-2">
                  {report.description}
                </div>
                
                <div className="flex flex-col gap-1 mt-auto pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">{new Date(report.created_at).toLocaleDateString()}</span>
                    {report.severity && (
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        report.severity === 'emergency' ? 'bg-red-100 text-red-700' :
                        report.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                        report.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>{t(report.severity)}</span>
                    )}
                  </div>
                  {report.assigned_vet_id && (
                    <span className="text-xs text-blue-600 font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">medical_services</span>
                      {t('assigned_vet')}
                    </span>
                  )}
                  <div className="flex gap-2 mt-2">
                    <Link to={`/case/${report.id}`} className="flex-1 text-center text-primary font-bold text-sm hover:underline bg-primary/5 py-2 rounded-lg">
                      {t('view_case')}
                    </Link>
                    {(report.status === 'in_progress' || report.status === 'resolved') && (
                      <Link to={`/case/${report.id}`} className="flex-1 text-center text-[#004c22] font-bold text-sm hover:underline bg-green-50 py-2 rounded-lg flex items-center justify-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">chat</span>
                        {t('chat')}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {reports.length === 0 && (
            <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-gradient-to-b from-gray-50 to-white rounded-2xl border-2 border-dashed border-gray-200 shadow-sm">
              <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">description</span>
              <h4 className="text-xl font-bold text-gray-700 mb-2">No Reports Found</h4>
              <p className="text-gray-500 max-w-md">
                {t('no_reports_yet', "You haven't filed any health reports yet. Keep your livestock safe by reporting any symptoms early.")}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Add Animal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="bg-[#004c22] p-4 flex justify-between items-center text-white">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <span className="material-symbols-outlined">add_circle</span>
                {t('register_animal')}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAddAnimal} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t('animal_name_tag')}</label>
                <input name="name" required type="text" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] focus:border-[#004c22] outline-none" placeholder="e.g. Ganga or TAG-102" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('species')}</label>
                  <select name="species" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none">
                    <option>Cow</option>
                    <option>Buffalo</option>
                    <option>Goat</option>
                    <option>Sheep</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t('age_years')}</label>
                  <input name="age" required type="number" min="0" step="0.5" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none" placeholder="e.g. 3" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Sex</label>
                  <select name="sex" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none">
                    <option>Female</option>
                    <option>Male</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Color</label>
                  <input name="color" type="text" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none" placeholder="e.g. Black" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t('breed_optional')}</label>
                <input name="breed" type="text" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none" placeholder="e.g. Gir, Murrah" />
              </div>
              
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 font-bold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                  {t('cancel')}
                </button>
                <button type="submit" className="flex-1 py-3 font-bold text-white bg-[#004c22] rounded-lg hover:bg-[#003818] transition-colors">
                  {t('save_animal')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Print Modal */}
      {qrModalAnimal && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">
             <div className="flex justify-between items-center p-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-800">Print Passport QR</h3>
                <button onClick={() => setQrModalAnimal(null)} className="p-1 hover:bg-gray-100 rounded-full">
                  <span className="material-symbols-outlined">close</span>
                </button>
             </div>
             
             {/* Printable Card Area */}
             <div id={`qr-print-${qrModalAnimal.animal_id}`} className="p-6 bg-white flex flex-col items-center text-center">
                <div className="w-full border-2 border-emerald-900 rounded-xl p-6 bg-white shadow-sm flex flex-col items-center relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-1 bg-emerald-700"></div>
                   
                   <h2 className="font-black tracking-widest text-emerald-900 text-sm mb-4">PASHU RAKSHAK</h2>
                   
                   <div className="flex items-center gap-2 mb-1">
                      <span className="material-symbols-outlined text-emerald-700">{qrModalAnimal.icon}</span>
                      <span className="font-black text-xl text-gray-900 uppercase tracking-wide">{qrModalAnimal.name}</span>
                   </div>
                   <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">ANIMAL ID: {qrModalAnimal.display_id || qrModalAnimal.animal_id}</p>
                   
                   <div className="bg-white p-2 rounded-lg border border-gray-200 mb-4 inline-block">
                     <QRCode 
                       value={`[PASHU RAKSHAK ID]\nID: ${qrModalAnimal.display_id || qrModalAnimal.animal_id}\nName: ${qrModalAnimal.name}\nSpecies: ${qrModalAnimal.species} (${qrModalAnimal.breed})\nAge: ${qrModalAnimal.age} Yrs\nSex: ${qrModalAnimal.sex || 'N/A'}\nColor: ${qrModalAnimal.color || 'N/A'}\nStatus: ${qrModalAnimal.health}\n\n[OWNER INFO]\nName: ${qrModalAnimal.owner_name}\nContact: ${qrModalAnimal.owner_mobile}\nLocation: ${qrModalAnimal.owner_location}`} 
                       size={180} 
                       level="L" 
                     />
                   </div>
                   
                   <p className="text-xs font-bold text-gray-600 mt-2">Scan to view Digital</p>
                   <p className="text-xs font-bold text-emerald-700">Pashu Passport</p>
                </div>
             </div>
             
             <div className="p-4 bg-gray-50 flex gap-3 border-t border-gray-100">
               <button 
                  onClick={() => {
                     const printContent = document.getElementById(`qr-print-${qrModalAnimal.animal_id}`);
                     const windowPrint = window.open('', '', 'width=600,height=800');
                     windowPrint?.document.write(`
                       <html>
                         <head>
                           <title>Print QR - ${qrModalAnimal.animal_id}</title>
                           <script src="https://cdn.tailwindcss.com"></script>
                         </head>
                         <body style="display:flex;justify-content:center;align-items:center;height:100vh;background:#f9fafb;">
                           ${printContent?.outerHTML}
                           <script>setTimeout(() => { window.print(); window.close(); }, 500);</script>
                         </body>
                       </html>
                     `);
                     windowPrint?.document.close();
                  }}
                  className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
               >
                 <span className="material-symbols-outlined text-[20px]">print</span>
                 Print Card
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Emergency SOS Modal */}
      <EmergencySOSModal 
        isOpen={isSOSModalOpen} 
        onClose={() => setIsSOSModalOpen(false)} 
        animals={animals} 
      />

    </div>
  );
};
