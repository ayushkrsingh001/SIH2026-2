
export type EmergencyPriority = 'CRITICAL' | 'URGENT';
export type EmergencyStatus = 'SEARCHING_VET' | 'ALERT_SENT' | 'ACCEPTED' | 'ON_THE_WAY' | 'ARRIVED' | 'RESOLVED' | 'CANCELLED' | 'EXPIRED';

export interface EmergencyCase {
  id: string;
  emergency_id: string;
  farmer_id: string;
  animal_type: string;
  emergency_reason: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  village?: string;
  district?: string;
  priority: EmergencyPriority;
  status: EmergencyStatus;
  assigned_vet_id?: string;
  created_at: string;
  accepted_at?: string;
  arrived_at?: string;
  resolved_at?: string;
  treatment_provided?: string;
  follow_up_required?: boolean;
  next_visit_date?: string;
}

let audioInterval: any = null;
let audioCtx: AudioContext | null = null;

export const playEmergencySound = () => {
  if (typeof window === 'undefined') return;
  if (audioInterval) return; // Already playing
  
  try {
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const playBeep = () => {
      if (!audioCtx) return;
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); 
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.2);
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime + 0.4);
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.6);
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.8);
    };

    playBeep();
    audioInterval = setInterval(playBeep, 1000); // Repeat every 1 second
  } catch (e) {
    console.warn('Audio Context failed, browser may block autoplay without interaction.', e);
  }
};

export const stopEmergencySound = () => {
  if (audioInterval) {
    clearInterval(audioInterval);
    audioInterval = null;
  }
  if (audioCtx && audioCtx.state !== 'closed') {
    audioCtx.close().catch(e => console.warn('Error closing AudioContext', e));
    audioCtx = null;
  }
};

// Calculate distance (Fallback if PostgreSQL RPC is not used)
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
};

const deg2rad = (deg: number) => {
  return deg * (Math.PI / 180);
};

export const generateEmergencyId = () => {
  return `SOS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
};
