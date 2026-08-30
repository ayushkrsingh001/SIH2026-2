import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useTranslation } from 'react-i18next';

export const AnimalProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();
  
  const [animal, setAnimal] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnimal = async () => {
      if (!id || !user) return;
      
      // Fetch Animal
      const { data: animalData, error: animalError } = await supabase
        .from('animals')
        .select('*')
        .eq('id', id)
        .single();
        
      if (animalError) {
        console.error(animalError);
        alert('Animal not found');
        navigate('/dashboard');
        return;
      }
      setAnimal(animalData);

      // Fetch Reports
      const { data: reportData, error: reportError } = await supabase
        .from('disease_reports')
        .select('*')
        .eq('animal_id', id)
        .order('created_at', { ascending: false });
        
      if (!reportError && reportData) {
        setReports(reportData);
      }
      
      setLoading(false);
    };

    // If Demo User, use mock data
    if ((user as any).id === 'demo-user-123') {
        setAnimal({
           id,
           tag_name: id === '1' ? 'Ganga' : 'Ramu',
           species: id === '1' ? 'Cow' : 'Buffalo',
           breed: id === '1' ? 'Gir' : 'Murrah',
           age_months: id === '1' ? 48 : 36,
           health: id === '1' ? 'Healthy' : 'Needs Checkup'
        });
        setReports([]);
        setLoading(false);
        return;
    }

    fetchAnimal();
  }, [id, user, navigate]);

  if (loading) return <div className="p-12 text-center text-gray-500 font-bold">Loading animal records...</div>;
  if (!animal) return null;

  return (
    <div className="w-full flex flex-col max-w-6xl mx-auto pb-12 gap-6">
      
      {/* Back Button */}
      <div className="pt-2">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-[#004c22] bg-white border border-gray-200 px-4 py-2 rounded-full font-bold shadow-sm hover:shadow-md transition-all w-fit"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          {t('back_to_dashboard', 'Back to Dashboard')}
        </button>
      </div>

      {/* Hero Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
        <div className="h-32 bg-gradient-to-r from-[#004c22] to-green-600 relative overflow-hidden">
           {/* Abstract pattern */}
           <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px]"></div>
        </div>
        <div className="px-6 md:px-8 pb-6 pt-0">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-28 h-28 bg-white p-2 rounded-2xl shadow-lg shrink-0 mx-auto md:mx-0 relative z-10 -mt-12">
                 <div className="w-full h-full bg-green-50 rounded-xl flex items-center justify-center border border-green-100">
                   <span className="material-symbols-outlined text-5xl text-[#004c22]">
                      {animal.species?.toLowerCase() === 'cow' ? 'cruelty_free' : 'pets'}
                   </span>
                 </div>
              </div>
              <div className="pt-2 md:pt-4 text-center md:text-left flex flex-col justify-center">
                <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2">{animal.tag_name}</h1>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <span className="bg-gray-100 text-gray-700 font-bold px-3 py-1 rounded-full text-sm shadow-sm border border-gray-200 capitalize">
                    {animal.species}
                  </span>
                  <span className="bg-gray-100 text-gray-700 font-bold px-3 py-1 rounded-full text-sm shadow-sm border border-gray-200 capitalize">
                    {animal.breed || 'Local Breed'}
                  </span>
                  <span className="bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full text-sm shadow-sm border border-blue-100 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">tag</span>
                    ID: {animal.id.substring(0,8).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
            <div className="pt-4 md:pt-6 flex justify-center md:justify-end shrink-0 w-full md:w-auto">
               <button className="flex items-center justify-center gap-2 bg-[#004c22] text-white px-5 py-2.5 rounded-lg font-bold hover:bg-[#003818] shadow-md transition-all active:scale-95 w-full md:w-auto h-fit">
                  <span className="material-symbols-outlined text-[20px]">edit</span>
                  Edit Profile
               </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column - Stats */}
        <div className="flex flex-col gap-6">
          <Card className="shadow-sm border-gray-200 rounded-2xl overflow-hidden">
            <CardHeader className="bg-gray-50 border-b border-gray-100 pb-4">
               <CardTitle className="text-sm uppercase tracking-wider text-gray-600 font-black flex items-center gap-2">
                 <span className="material-symbols-outlined text-[#004c22]">fingerprint</span>
                 {t('identity_and_status', 'Identity & Status')}
               </CardTitle>
            </CardHeader>
            <CardContent className="p-6 flex flex-col gap-5">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100 shrink-0">
                     <span className="material-symbols-outlined">calendar_clock</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-gray-400 uppercase mb-0.5">{t('age', 'Age')}</span>
                    <span className="font-black text-gray-900 text-xl">{animal.age_months ? `${Math.round(animal.age_months / 12)} Years` : 'Unknown'}</span>
                  </div>
               </div>
               <div className="h-px bg-gray-100 w-full"></div>
               <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 ${animal.health === 'Healthy' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                     <span className="material-symbols-outlined">{animal.health === 'Healthy' ? 'monitor_heart' : 'personal_injury'}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-gray-400 uppercase mb-0.5">{t('current_health', 'Current Health')}</span>
                    <Badge variant={animal.health === 'Healthy' ? 'default' : 'destructive'} className={`${animal.health === 'Healthy' ? 'bg-green-100 text-green-800 hover:bg-green-100 border-none px-3 py-1 text-sm shadow-sm' : 'px-3 py-1 text-sm shadow-sm'}`}>
                      {animal.health || 'Unknown'}
                    </Badge>
                  </div>
               </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm border-gray-200 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                   <span className="material-symbols-outlined">verified</span>
                </div>
                <div>
                   <h3 className="font-black text-blue-900 leading-tight mb-1">NADP Registered</h3>
                   <p className="text-[11px] text-blue-700 font-bold leading-tight">National Animal Disease Control Programme</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Reports */}
        <div className="md:col-span-2">
          <Card className="shadow-sm border-gray-200 rounded-2xl h-full flex flex-col overflow-hidden">
             <CardHeader className="bg-white border-b border-gray-100 pb-4 pt-5 px-6 flex flex-row items-center justify-between">
                <CardTitle className="text-lg text-gray-900 font-black flex items-center gap-2">
                   <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600 hidden sm:block">
                     <span className="material-symbols-outlined text-[20px] block">medical_information</span>
                   </div>
                   {t('health_history_reports', 'Health History Reports')}
                </CardTitle>
                <Link to="/report/new" className="text-sm font-bold bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-700 shadow-sm shadow-blue-200 transition-colors flex items-center gap-1 shrink-0">
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  <span className="hidden sm:inline">{t('new_report', 'New Report')}</span>
                  <span className="sm:hidden">Report</span>
                </Link>
             </CardHeader>
             <CardContent className="p-0 flex-1 bg-gray-50/50">
               {reports.length === 0 ? (
                  <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center h-full">
                    <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">description</span>
                    <h3 className="text-lg font-bold text-gray-700 mb-1">No Health Issues</h3>
                    <p className="text-sm">There are no reports recorded for this animal.</p>
                  </div>
               ) : (
                  <div className="flex flex-col divide-y divide-gray-100 bg-white">
                     {reports.map(report => (
                       <div key={report.id} className="p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 hover:bg-blue-50/30 transition-colors">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 text-lg mb-1 line-clamp-1">{report.title || report.disease_name}</h4>
                            <p className="text-sm text-gray-500 flex items-center gap-1.5 mb-2">
                               <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                               {new Date(report.created_at).toLocaleDateString()}
                            </p>
                            {report.description && (
                               <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-3 shrink-0 border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100 w-full sm:w-auto justify-between sm:justify-end">
                            <Badge variant={report.status === 'resolved' ? 'default' : 'secondary'} className={`uppercase text-[11px] font-bold px-2.5 py-1 shadow-sm ${report.status === 'resolved' ? 'bg-green-100 text-green-700 hover:bg-green-200 border-none' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-none'}`}>
                              {report.status.replace('_', ' ')}
                            </Badge>
                            <Link to={`/case/${report.id}`} className="text-blue-700 bg-blue-50 px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-100 transition-colors flex items-center gap-1 shadow-sm">
                               View Case
                               <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                            </Link>
                          </div>
                       </div>
                     ))}
                  </div>
               )}
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
