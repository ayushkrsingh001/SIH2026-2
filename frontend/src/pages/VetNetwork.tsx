import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

const SPECIALIZATION_FILTERS = [
  'All',
  'Livestock & Cattle',
  'Buffalo',
  'Poultry',
  'Small Animals',
  'Large Animals',
  'General Veterinary',
];

export const VetNetwork = () => {
  const { user } = useAuth();
  const [vets, setVets] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [specFilter, setSpecFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState('all');
  const [selectedVet, setSelectedVet] = useState<any>(null);

  useEffect(() => {
    fetchVets();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [vets, searchQuery, specFilter, availFilter]);

  const fetchVets = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, mobile, village, district, state, clinic_name, specialization, experience_years, vet_degree, vet_registration_no, vet_specialization, vet_experience_years, vet_clinic_name, is_available, latitude, longitude, created_at')
      .in('role', ['vet', 'veterinarian'])
      .order('is_available', { ascending: false });
    
    if (error) console.error(error);
    else setVets(data || []);
    setLoading(false);
  };

  const applyFilters = () => {
    let result = [...vets];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(v => 
        (v.full_name || '').toLowerCase().includes(q) ||
        (v.district || '').toLowerCase().includes(q) ||
        (v.state || '').toLowerCase().includes(q) ||
        (v.clinic_name || v.vet_clinic_name || '').toLowerCase().includes(q) ||
        (v.specialization || v.vet_specialization || '').toLowerCase().includes(q)
      );
    }

    // Specialization filter
    if (specFilter !== 'All') {
      result = result.filter(v => {
        const spec = (v.specialization || v.vet_specialization || '').toLowerCase();
        return spec.includes(specFilter.toLowerCase());
      });
    }

    // Availability filter
    if (availFilter === 'available') {
      result = result.filter(v => v.is_available !== false);
    }

    setFiltered(result);
  };

  const getAvailabilityBadge = (isAvailable: boolean | null) => {
    if (isAvailable === false) {
      return <span className="flex items-center gap-1 text-xs font-bold text-gray-500"><span className="w-2 h-2 rounded-full bg-gray-400"></span> Offline</span>;
    }
    return <span className="flex items-center gap-1 text-xs font-bold text-green-700"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Available</span>;
  };

  const getSpec = (v: any) => v.specialization || v.vet_specialization || 'General Veterinary';
  const getExp = (v: any) => v.experience_years || v.vet_experience_years || null;
  const getClinic = (v: any) => v.clinic_name || v.vet_clinic_name || null;
  const getLocation = (v: any) => [v.village, v.district, v.state].filter(Boolean).join(', ') || 'Location not provided';

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <button 
        onClick={() => window.location.href = '/dashboard'}
        className="flex items-center gap-1 text-gray-500 hover:text-[#004c22] font-bold transition-colors w-fit"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        Back to Dashboard
      </button>

      {/* Header */}
      <div className="flex items-center gap-3 border-b pb-4">
        <span className="material-symbols-outlined text-4xl text-[#004c22] bg-green-50 p-2 rounded-xl">medical_services</span>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Veterinarian Network</h1>
          <p className="text-gray-500">Find verified veterinarians near you for expert animal care.</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[20px]">search</span>
            <Input 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by name, clinic, district, or specialization..."
              className="pl-10"
            />
          </div>
          <select 
            value={specFilter}
            onChange={e => setSpecFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#004c22]/20"
          >
            {SPECIALIZATION_FILTERS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={availFilter}
            onChange={e => setAvailFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#004c22]/20"
          >
            <option value="all">All Vets</option>
            <option value="available">🟢 Available Now</option>
          </select>
        </div>
        <p className="text-xs text-gray-400 font-medium">{filtered.length} veterinarian(s) found</p>
      </div>

      {/* Vet Cards */}
      {loading ? (
        <div className="text-center p-12 text-gray-500">Loading veterinarian network...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center p-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <span className="material-symbols-outlined text-5xl text-gray-300 mb-3 block">search_off</span>
          <h3 className="text-lg font-bold text-gray-700">No veterinarians found</h3>
          <p className="text-gray-500">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(vet => (
            <Card key={vet.id} className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1 overflow-hidden">
              <CardContent className="p-0">
                {/* Card Header */}
                <div className="bg-gradient-to-r from-[#004c22] to-[#007a38] p-5 text-white">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-white font-black text-2xl shrink-0 border-2 border-white/40">
                      {vet.full_name ? vet.full_name.charAt(0).toUpperCase() : 'V'}
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getAvailabilityBadge(vet.is_available)}
                      </div>
                      <h3 className="text-lg font-bold line-clamp-1">Dr. {vet.full_name || 'Veterinarian'}</h3>
                      <p className="text-white/80 text-sm">Veterinary Doctor</p>
                    </div>
                  </div>
                </div>
                
                {/* Card Body */}
                <div className="p-5 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-[16px] text-[#004c22]">stethoscope</span>
                    <span className="font-medium text-gray-800">{getSpec(vet)}</span>
                  </div>
                  
                  {getExp(vet) && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="material-symbols-outlined text-[16px] text-orange-500">star</span>
                      <span className="text-gray-700">{getExp(vet)} Years Experience</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-[16px] text-blue-500">location_on</span>
                    <span className="text-gray-700 line-clamp-1">{getLocation(vet)}</span>
                  </div>
                  
                  {getClinic(vet) && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="material-symbols-outlined text-[16px] text-purple-500">local_hospital</span>
                      <span className="text-gray-700 line-clamp-1">{getClinic(vet)}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-[16px] text-green-600">verified</span>
                    <span className="text-green-700 font-bold">Verified Veterinarian</span>
                  </div>

                  {/* Contact */}
                  {vet.mobile && (
                    <div className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded-lg">
                      <span className="material-symbols-outlined text-[16px] text-gray-500">call</span>
                      <span className="text-gray-800 font-medium">{vet.mobile}</span>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-2 pt-3 border-t border-gray-100">
                    {vet.mobile ? (
                      <a 
                        href={`tel:${vet.mobile}`} 
                        className="flex-1 flex items-center justify-center gap-2 bg-[#004c22] text-white font-bold py-2.5 rounded-lg hover:bg-[#003818] transition-colors text-sm"
                      >
                        <span className="material-symbols-outlined text-[18px]">call</span>
                        Call Doctor
                      </a>
                    ) : (
                      <button className="flex-1 flex items-center justify-center gap-2 bg-gray-200 text-gray-500 font-bold py-2.5 rounded-lg cursor-not-allowed text-sm" disabled>
                        <span className="material-symbols-outlined text-[18px]">call</span>
                        No Phone
                      </button>
                    )}
                    <button 
                      onClick={() => setSelectedVet(vet)}
                      className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-[#004c22] text-[#004c22] font-bold py-2.5 rounded-lg hover:bg-green-50 transition-colors text-sm"
                    >
                      <span className="material-symbols-outlined text-[18px]">visibility</span>
                      View Profile
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Vet Profile Modal */}
      {selectedVet && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedVet(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#004c22] to-[#007a38] p-6 text-white relative">
              <button onClick={() => setSelectedVet(null)} className="absolute top-4 right-4 hover:bg-white/20 p-1 rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-white font-black text-3xl border-4 border-white/30">
                  {selectedVet.full_name ? selectedVet.full_name.charAt(0).toUpperCase() : 'V'}
                </div>
                <div>
                  {getAvailabilityBadge(selectedVet.is_available)}
                  <h2 className="text-2xl font-black mt-1">Dr. {selectedVet.full_name || 'Veterinarian'}</h2>
                  <p className="text-white/80">Veterinary Doctor</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-[14px] text-green-300">verified</span>
                    <span className="text-green-300 text-xs font-bold">Verified Veterinarian</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 flex flex-col gap-5">
              {/* Professional Info */}
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">work</span>
                  Professional Information
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Specialization</span>
                    <span className="text-sm font-bold text-gray-900">{getSpec(selectedVet)}</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Experience</span>
                    <span className="text-sm font-bold text-gray-900">{getExp(selectedVet) ? `${getExp(selectedVet)} Years` : 'N/A'}</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Qualification</span>
                    <span className="text-sm font-bold text-gray-900">{selectedVet.vet_degree || 'BVSc & AH'}</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Registration</span>
                    <span className="text-sm font-bold text-gray-900">{selectedVet.vet_registration_no || 'VCI Registered'}</span>
                  </div>
                </div>
              </div>

              {/* Clinic */}
              {getClinic(selectedVet) && (
                <div>
                  <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">local_hospital</span>
                    Clinic / Hospital
                  </h4>
                  <div className="bg-purple-50 border border-purple-100 p-4 rounded-lg">
                    <p className="font-bold text-gray-900">{getClinic(selectedVet)}</p>
                  </div>
                </div>
              )}

              {/* Location */}
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">location_on</span>
                  Location
                </h4>
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
                  <p className="font-bold text-gray-900">{getLocation(selectedVet)}</p>
                </div>
              </div>

              {/* Contact */}
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  Contact
                </h4>
                <div className="flex flex-col gap-3">
                  {selectedVet.mobile ? (
                    <>
                      <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-green-600">phone_in_talk</span>
                          <span className="font-bold text-gray-900 text-lg">{selectedVet.mobile}</span>
                        </div>
                        <button 
                          onClick={() => navigator.clipboard.writeText(selectedVet.mobile)}
                          className="text-xs font-bold text-green-700 bg-green-100 px-3 py-1 rounded-md hover:bg-green-200 transition-colors"
                        >
                          Copy
                        </button>
                      </div>
                      <a 
                        href={`tel:${selectedVet.mobile}`}
                        className="w-full flex items-center justify-center gap-3 bg-[#004c22] text-white font-bold py-3.5 rounded-xl hover:bg-[#003818] transition-colors text-lg shadow-lg"
                      >
                        <span className="material-symbols-outlined text-2xl">call</span>
                        Call Dr. {selectedVet.full_name?.split(' ')[0] || 'Veterinarian'}
                      </a>
                    </>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg text-center text-gray-500">
                      <p className="font-medium">Phone number not available.</p>
                      <p className="text-sm mt-1">Contact through the disease report system.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
