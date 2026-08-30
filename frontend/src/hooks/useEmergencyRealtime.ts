import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { EmergencyCase } from '../lib/emergencyUtils';

export const useEmergencyRealtime = (role: 'farmer' | 'vet' | 'admin', userId?: string) => {
  const [activeEmergencies, setActiveEmergencies] = useState<EmergencyCase[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial fetch
  useEffect(() => {
    if (!userId && role !== 'admin') {
      setLoading(false);
      return;
    }

    const fetchEmergencies = async () => {
      try {
        let query = supabase.from('emergency_cases').select('*');
        
        // Exclude resolved/cancelled from active list, except maybe for admins who want to see today's
        if (role !== 'admin') {
          query = query.not('status', 'in', '("RESOLVED","CANCELLED","EXPIRED")');
        }

        if (role === 'farmer') {
          query = query.eq('farmer_id', userId);
        } else if (role === 'vet') {
          // Vets see emergencies searching for a vet (unassigned), OR ones assigned to them
          query = query.or(`status.eq.SEARCHING_VET,assigned_vet_id.eq.${userId}`);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        setActiveEmergencies(data as EmergencyCase[]);
      } catch (err) {
        console.error('Error fetching emergencies:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmergencies();
  }, [role, userId]);

  // Realtime subscription
  useEffect(() => {
    if (!userId && role !== 'admin') return;

    const channel = supabase
      .channel('public:emergency_cases')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'emergency_cases' },
        (payload) => {
          console.log('Emergency Realtime Payload:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newCase = payload.new as EmergencyCase;
            // Filter logic for insert
            if (role === 'farmer' && newCase.farmer_id !== userId) return;
            if (role === 'vet' && newCase.status !== 'SEARCHING_VET' && newCase.assigned_vet_id !== userId) return;
            
            setActiveEmergencies(prev => [newCase, ...prev]);
          } 
          else if (payload.eventType === 'UPDATE') {
            const updatedCase = payload.new as EmergencyCase;
            setActiveEmergencies(prev => {
              // If vet declines/ignores and it is still SEARCHING_VET, we want it in the list (or if it's assigned to them).
              // If it becomes RESOLVED/CANCELLED, maybe remove from active (or update state)
              const exists = prev.find(c => c.id === updatedCase.id);
              
              if (['RESOLVED', 'CANCELLED', 'EXPIRED'].includes(updatedCase.status) && role !== 'admin') {
                 // Update it first so UI can show "Resolved" momentarily, but usually we filter it out.
                 // Let's just update the state, components can filter it if they want.
                 return prev.map(c => c.id === updatedCase.id ? updatedCase : c);
              }

              if (exists) {
                return prev.map(c => c.id === updatedCase.id ? updatedCase : c);
              } else {
                // E.g. assigned to this vet now
                if (role === 'vet' && updatedCase.assigned_vet_id === userId) {
                  return [updatedCase, ...prev];
                }
                return prev;
              }
            });
          }
          else if (payload.eventType === 'DELETE') {
            setActiveEmergencies(prev => prev.filter(c => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [role, userId]);

  return { activeEmergencies, loading };
};
