import React, { useEffect } from 'react';
import type { EmergencyCase } from '../../lib/emergencyUtils';
import { playEmergencySound, stopEmergencySound } from '../../lib/emergencyUtils';

interface VetEmergencyPopupProps {
  emergency: EmergencyCase | null;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
}

export const VetEmergencyPopup: React.FC<VetEmergencyPopupProps> = ({ emergency, onAccept, onDecline }) => {
  useEffect(() => {
    if (emergency && emergency.status === 'SEARCHING_VET') {
      playEmergencySound();
    }
    
    return () => {
      stopEmergencySound();
    };
  }, [emergency]);

  if (!emergency || emergency.status !== 'SEARCHING_VET') return null;

  return (
    <div className="fixed inset-0 bg-red-900/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border-4 border-red-600 animate-in fade-in zoom-in duration-200">
        
        <div className="bg-red-600 p-6 flex flex-col items-center justify-center text-white relative">
          <div className="absolute top-4 right-4">
             <button onClick={() => stopEmergencySound()} className="bg-red-700 hover:bg-red-800 p-2 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
               <span className="material-symbols-outlined text-[16px]">volume_off</span>
               MUTE
             </button>
          </div>
          <span className="material-symbols-outlined text-6xl animate-ping mb-2">emergency</span>
          <h2 className="text-3xl font-black uppercase tracking-widest text-center">Emergency Alert</h2>
          <p className="text-red-100 font-bold mt-1 tracking-wide text-center">IMMEDIATE VETERINARY ASSISTANCE REQUIRED</p>
        </div>

        <div className="p-8 flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-6 bg-red-50 p-6 rounded-xl border border-red-100">
            <div>
              <p className="text-sm text-red-800 font-bold mb-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">pets</span> Animal
              </p>
              <p className="text-xl font-black text-gray-900">{emergency.animal_type}</p>
            </div>
            
            <div>
              <p className="text-sm text-red-800 font-bold mb-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">warning</span> Reason
              </p>
              <p className="text-xl font-black text-gray-900">{emergency.emergency_reason}</p>
            </div>
            
            <div>
              <p className="text-sm text-red-800 font-bold mb-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">location_on</span> Location
              </p>
              <p className="text-lg font-bold text-gray-900">{emergency.village}, {emergency.district}</p>
              <p className="text-sm text-gray-500">Distance approx 3.8 km</p>
            </div>

            <div>
              <p className="text-sm text-red-800 font-bold mb-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">schedule</span> Received
              </p>
              <p className="text-lg font-bold text-gray-900">
                {new Date(emergency.created_at).toLocaleTimeString()}
              </p>
            </div>
          </div>

          {emergency.description && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p className="text-sm font-bold text-gray-700 mb-1">Additional Notes:</p>
              <p className="text-gray-900 italic">"{emergency.description}"</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <button 
              onClick={() => { stopEmergencySound(); onDecline(emergency.id); }} 
              className="flex-1 py-4 font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 border border-gray-300 transition-colors"
            >
              DECLINE
            </button>
            <button 
              onClick={() => { stopEmergencySound(); onAccept(emergency.id); }} 
              className="flex-[2] py-4 font-black text-white bg-red-600 rounded-xl hover:bg-red-700 shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 text-xl active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined">check_circle</span>
              ACCEPT EMERGENCY
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
