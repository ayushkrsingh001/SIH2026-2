import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../hooks/useAuth';
import { generateEmergencyId } from '../../lib/emergencyUtils';
import { useTranslation } from 'react-i18next';

interface EmergencySOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  animals: any[];
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({ isOpen, onClose, animals }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [step, setStep] = useState<'CONFIRM' | 'DETAILS' | 'SENDING' | 'SENT' | 'ERROR'>('CONFIRM');
  const [selectedAnimal, setSelectedAnimal] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [geoData, setGeoData] = useState<{village: string, district: string}>({village: 'Unknown', district: 'Unknown'});
  const [locationStatus, setLocationStatus] = useState<'detecting' | 'detected' | 'failed'>('detecting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('CONFIRM');
      setSelectedAnimal('');
      setReason('');
      setDescription('');
      setErrorMessage(null);
      
      // Auto-detect location
      if ('geolocation' in navigator) {
        setLocationStatus('detecting');
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            setLocation({ lat, lng });
            
            // Try reverse geocoding to get real village/district
            try {
              const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14`);
              const data = await res.json();
              if (data && data.address) {
                const district = data.address.state_district || data.address.county || data.address.city || 'Unknown District';
                const village = data.address.village || data.address.suburb || data.address.town || 'Unknown Area';
                setGeoData({ village, district });
              }
            } catch (e) {
              console.warn("Reverse geocode failed", e);
            }
            
            setLocationStatus('detected');
          },
          (err) => {
            console.error('GPS Error:', err);
            setLocationStatus('failed');
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
      } else {
        setLocationStatus('failed');
      }
    }
  }, [isOpen]);

  const handleSendSOS = async () => {
    setStep('SENDING');
    try {
      if (!user) throw new Error("Not logged in");

      const emergencyId = generateEmergencyId();
      
      let lat = location?.lat || 19.0760; // fallback to Mumbai for MVP if failed
      let lng = location?.lng || 72.8777;

      const payload = {
        emergency_id: emergencyId,
        farmer_id: user.id,
        animal_type: selectedAnimal || 'Unknown',
        emergency_reason: reason,
        description: description,
        latitude: lat,
        longitude: lng,
        priority: 'CRITICAL',
        status: 'SEARCHING_VET',
        village: geoData.village,
        district: geoData.district
      };

      const { error } = await supabase.from('emergency_cases').insert([payload]);
      
      if (error) {
        throw error;
      }
      
      setStep('SENT');
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (error: any) {
      console.error("SOS failed", error);
      setErrorMessage(error?.message || "Unknown error occurred");
      setStep('ERROR');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-red-900/40 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border-2 border-red-500 animate-in fade-in zoom-in duration-200">
        
        <div className="bg-red-600 p-4 flex justify-between items-center text-white">
          <h3 className="font-black text-xl flex items-center gap-2 tracking-wide uppercase">
            <span className="material-symbols-outlined text-3xl animate-pulse">emergency</span>
            {t('emergency_sos_btn')}
          </h3>
          {step !== 'SENDING' && (
             <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition-colors">
               <span className="material-symbols-outlined">close</span>
             </button>
          )}
        </div>

        <div className="p-6">
          {step === 'CONFIRM' && (
            <div className="flex flex-col gap-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-red-200">
                  <span className="material-symbols-outlined text-5xl">warning</span>
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">पशु आपातकाल?</h2>
                <p className="text-gray-700 font-bold mb-4">
                  क्या आपके पशु को तत्काल पशु चिकित्सा सहायता की आवश्यकता है?
                </p>
                <div className="bg-red-50 border border-red-100 p-4 rounded-lg text-left">
                  <p className="text-sm text-red-800 font-bold mb-2">Emergency Examples:</p>
                  <ul className="text-sm text-red-700 list-disc pl-5 space-y-1">
                    <li>Animal unable to stand</li>
                    <li>Severe breathing difficulty</li>
                    <li>Heavy bleeding</li>
                    <li>Sudden collapse</li>
                  </ul>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-3 font-bold text-gray-700 bg-gray-100 rounded-lg">
                  CANCEL
                </button>
                <button 
                  onClick={() => setStep('DETAILS')} 
                  className="flex-1 py-3 font-black text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-md shadow-red-500/30 active:scale-95 transition-all"
                >
                  YES, CONTINUE
                </button>
              </div>
            </div>
          )}

          {step === 'DETAILS' && (
            <div className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Select Animal</label>
                <select 
                  value={selectedAnimal} 
                  onChange={(e) => setSelectedAnimal(e.target.value)}
                  className="w-full border-2 border-red-200 rounded-lg p-3 outline-none focus:border-red-500"
                >
                  <option value="">-- Select Animal --</option>
                  {animals.map(a => (
                    <option key={a.id} value={`${a.species} (${a.name})`}>{a.name} - {a.species}</option>
                  ))}
                  <option value="Other">Other unregistered animal</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Emergency Reason</label>
                <select 
                  value={reason} 
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full border-2 border-red-200 rounded-lg p-3 outline-none focus:border-red-500"
                >
                  <option value="">-- Select Reason --</option>
                  <option value="Animal collapsed">Animal collapsed</option>
                  <option value="Difficulty breathing">Difficulty breathing</option>
                  <option value="Severe bleeding/injury">Severe bleeding/injury</option>
                  <option value="Cannot stand/walk">Cannot stand/walk</option>
                  <option value="Sudden severe illness">Sudden severe illness</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-700 font-bold">
                  <span className="material-symbols-outlined text-gray-500">location_on</span>
                  Location
                </div>
                {locationStatus === 'detecting' && <span className="text-xs text-yellow-600 font-bold">Detecting...</span>}
                {locationStatus === 'detected' && <span className="text-xs text-green-600 font-bold">Detected ✓</span>}
                {locationStatus === 'failed' && <span className="text-xs text-red-600 font-bold">Failed</span>}
              </div>

              <div className="text-xs text-gray-500 text-center">
                Your location will be shared with the responding veterinary officer.
              </div>

              <button 
                disabled={!selectedAnimal || !reason}
                onClick={handleSendSOS} 
                className="w-full py-4 font-black text-xl text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-xl shadow-red-600/40 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 mt-2"
              >
                <span className="material-symbols-outlined">cell_tower</span>
                SEND EMERGENCY ALERT
              </button>
            </div>
          )}

          {step === 'SENDING' && (
            <div className="text-center py-10 flex flex-col items-center">
              <span className="material-symbols-outlined text-5xl text-red-600 animate-spin">refresh</span>
              <h2 className="text-xl font-bold text-gray-900 mt-4">Sending alert...</h2>
              <p className="text-gray-500 mt-2">Finding nearest available Veterinary Officer</p>
            </div>
          )}

          {step === 'SENT' && (
            <div className="text-center py-10">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-green-200">
                <span className="material-symbols-outlined text-5xl">check_circle</span>
              </div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Alert Sent!</h2>
              <p className="text-gray-600 font-bold">Please wait for a Vet to respond.</p>
            </div>
          )}
          
          {step === 'ERROR' && (
            <div className="text-center py-8">
              <span className="material-symbols-outlined text-5xl text-red-600 mb-4">error</span>
              <h2 className="text-xl font-bold text-gray-900">Failed to send alert</h2>
              <p className="text-sm text-red-600 mt-2 font-mono bg-red-50 p-2 rounded">{errorMessage}</p>
              <button onClick={() => setStep('DETAILS')} className="mt-4 px-6 py-2 bg-gray-200 rounded-lg font-bold">Try Again</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
