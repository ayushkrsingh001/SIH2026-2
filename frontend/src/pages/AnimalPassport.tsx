import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import QRCode from 'react-qr-code';

export const AnimalPassport = () => {
  const { animalId } = useParams<{ animalId: string }>();
  const { user, role } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [animal, setAnimal] = useState<any>(null);
  const [vaccinations, setVaccinations] = useState<any[]>([]);
  const [diseaseReports, setDiseaseReports] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPassportData = async () => {
      setLoading(true);
      try {
        if (!animalId) throw new Error('Animal ID missing');

        // 1. Fetch Animal Data
        let query = supabase
          .from('animals')
          .select('*, profiles(full_name, mobile, village, district, state)');
          
        if (animalId.startsWith('PR-')) {
          query = query.eq('animal_id', animalId);
        } else {
          query = query.eq('id', animalId);
        }

        const { data: animalData, error: animalError } = await query.single();

        if (animalError || !animalData) {
          throw new Error('Animal passport not found');
        }

        if (animalData.passport_status === 'INACTIVE') {
          throw new Error('This animal passport is currently inactive.');
        }

        setAnimal(animalData);

        // 2. Fetch Vaccinations
        const { data: vaxData } = await supabase
          .from('vaccinations')
          .select('*')
          .eq('animal_id', animalData.id)
          .order('vaccination_date', { ascending: false });
        
        if (vaxData) setVaccinations(vaxData);

        // 3. Fetch Disease History
        const { data: diseaseData } = await supabase
          .from('disease_reports')
          .select('*, assigned_vet:profiles!disease_reports_assigned_vet_id_fkey(full_name)')
          .eq('animal_id', animalData.id)
          .order('created_at', { ascending: false });
        
        if (diseaseData) setDiseaseReports(diseaseData);

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPassportData();
  }, [animalId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Digital Pashu Passport...</p>
      </div>
    );
  }

  if (error || !animal) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <span className="material-symbols-outlined text-6xl text-red-400 mb-4">error</span>
        <h2 className="text-2xl font-black text-gray-800 mb-2">Access Denied</h2>
        <p className="text-gray-600 max-w-md">{error || 'Animal passport not found.'}</p>
        <Link to="/" className="mt-8 bg-emerald-600 text-white font-bold py-3 px-6 rounded-xl shadow-md">
          Return Home
        </Link>
      </div>
    );
  }

  const isAuthorized = user && (user.id === animal.owner_id || role === 'vet' || role === 'veterinarian' || role === 'admin');
  const passportUrl = `${window.location.origin}/passport/${animalId}`;

  // Combine history for timeline
  const timeline: any[] = [];
  vaccinations.forEach(v => {
    timeline.push({
      id: `vax-${v.id}`,
      date: new Date(v.vaccination_date),
      type: 'vaccination',
      title: `${v.disease} Vaccination`,
      subtitle: `Administered by ${v.vet_name}`,
      status: v.status
    });
  });
  diseaseReports.forEach(d => {
    timeline.push({
      id: `dis-${d.id}`,
      date: new Date(d.created_at),
      type: 'disease',
      title: d.disease_name || 'Health Check',
      subtitle: d.assigned_vet ? `Treated by Dr. ${d.assigned_vet.full_name}` : 'Report Logged',
      status: d.status
    });
  });
  
  timeline.sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="min-h-screen bg-gray-100 pb-12 font-sans">
      {/* Header */}
      <div className="bg-emerald-900 text-white pt-6 pb-16 px-4 md:px-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="flex justify-start mb-2">
            <button 
              onClick={() => window.history.length > 2 ? navigate(-1) : navigate('/')} 
              className="flex items-center gap-1.5 text-emerald-100 hover:text-white font-bold bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back
            </button>
          </div>
          <div className="flex justify-center mb-4">
             <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
               <span className="material-symbols-outlined text-4xl text-amber-400">workspace_premium</span>
             </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2 uppercase">Digital Pashu Passport</h1>
          <p className="text-emerald-100 font-medium">Verified Livestock Health Record</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-10 relative z-20 space-y-6">
        
        {/* Verification Status */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-emerald-50 border-b border-emerald-100 p-4 flex items-center justify-between">
             <div className="flex items-center gap-3">
               <span className="material-symbols-outlined text-emerald-600 bg-emerald-100 p-1.5 rounded-full">verified</span>
               <div>
                 <h2 className="font-bold text-emerald-900 leading-tight">VERIFIED ANIMAL RECORD</h2>
                 <p className="text-xs text-emerald-700 font-medium">Maintained by Pashu Rakshak</p>
               </div>
             </div>
             <div className="text-right">
               <p className="text-xs text-gray-500 font-bold mb-0.5">ANIMAL ID</p>
               <p className="font-black text-gray-900 text-lg tracking-wide">{animal.animal_id}</p>
             </div>
          </div>
          
          {/* Basic Identity */}
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
               <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-4xl text-emerald-600">
                    {animal.species?.toLowerCase() === 'cow' ? 'cruelty_free' : 'pets'}
                  </span>
               </div>
               <div>
                 <h3 className="text-3xl font-black text-gray-900">{animal.tag_name}</h3>
                 <p className="text-lg text-gray-600 font-medium">{animal.species} • {animal.breed || 'Unknown Breed'}</p>
               </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4">
               <div>
                 <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Sex</p>
                 <p className="font-bold text-gray-800">{animal.sex || 'Not Specified'}</p>
               </div>
               <div>
                 <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Age</p>
                 <p className="font-bold text-gray-800">{animal.age_months} Months</p>
               </div>
               <div>
                 <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Color</p>
                 <p className="font-bold text-gray-800">{animal.color || 'Not Specified'}</p>
               </div>
               <div>
                 <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Status</p>
                 <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${animal.health === 'Healthy' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                    {animal.health}
                 </span>
               </div>
            </div>
          </div>
        </div>

        {/* Ownership Information (Role-Based) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-black text-gray-900 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-400">person</span>
            Ownership Details
          </h3>
          
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            {isAuthorized ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Farmer Name</p>
                  <p className="font-bold text-gray-800">{animal.profiles?.full_name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Contact</p>
                  <p className="font-bold text-gray-800">{animal.profiles?.mobile}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Location</p>
                  <p className="font-bold text-gray-800">{animal.profiles?.village}, {animal.profiles?.district}, {animal.profiles?.state}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-gray-600">
                <span className="material-symbols-outlined text-amber-500">lock</span>
                <div>
                  <p className="font-bold text-gray-800">Registered Farmer</p>
                  <p className="text-xs">Location: {animal.profiles?.district || 'Unknown'}, {animal.profiles?.state || 'Unknown'}</p>
                  <p className="text-xs text-amber-600 mt-2 font-medium">Detailed ownership records are hidden for privacy. Login as Vet or Owner to view.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* QR Code Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row items-center gap-8 justify-center text-center md:text-left">
           <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm shrink-0">
             <QRCode value={passportUrl} size={140} level="H" />
           </div>
           <div>
             <h3 className="font-black text-gray-900 mb-2">Scan to Verify</h3>
             <p className="text-gray-600 text-sm mb-4 max-w-sm">
               Anyone can scan this QR code to view the public health and vaccination records of this animal instantly.
             </p>
             <div className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-gray-200">
               <span className="material-symbols-outlined text-[16px]">key</span>
               {animal.passport_id}
             </div>
           </div>
        </div>

        {/* Health Timeline */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-black text-gray-900 mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-emerald-600">monitor_heart</span>
            Health Timeline
          </h3>

          {timeline.length === 0 ? (
            <div className="text-center p-8 bg-gray-50 rounded-xl border border-gray-100">
               <span className="material-symbols-outlined text-4xl text-gray-300 mb-2">history</span>
               <p className="text-gray-500 font-medium">No medical history recorded yet.</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-gray-100 ml-3 md:ml-4 space-y-8">
              {timeline.map((event, idx) => (
                <div key={event.id} className="relative pl-6 md:pl-8">
                  <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                    event.type === 'vaccination' ? 'bg-blue-500' : 'bg-red-500'
                  }`}></div>
                  <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm relative group hover:border-emerald-200 transition-colors">
                     <span className="absolute top-4 right-4 text-xs font-bold text-gray-400">
                       {event.date.toLocaleDateString()}
                     </span>
                     <div className="flex items-center gap-2 mb-1">
                        <span className={`material-symbols-outlined text-[18px] ${event.type === 'vaccination' ? 'text-blue-500' : 'text-red-500'}`}>
                          {event.type === 'vaccination' ? 'vaccines' : 'medical_services'}
                        </span>
                        <h4 className="font-bold text-gray-900">{event.title}</h4>
                     </div>
                     <p className="text-sm text-gray-600 mb-3">{event.subtitle}</p>
                     
                     <span className={`inline-block px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                        event.status === 'COMPLETED' || event.status === 'resolved' ? 'bg-green-100 text-green-700' : 
                        event.status === 'OVERDUE' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                     }`}>
                       {event.status}
                     </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
