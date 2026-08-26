import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const AnimalProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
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
    <div className="w-full flex flex-col gap-6 max-w-5xl mx-auto pb-12">
      <button 
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-1 text-gray-500 hover:text-[#004c22] font-bold transition-colors w-fit -mt-2 mb-2"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        Back to Dashboard
      </button>

      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center border border-green-100 shadow-sm shrink-0">
          <span className="material-symbols-outlined text-3xl text-[#004c22]">
             {animal.species.toLowerCase() === 'cow' ? 'cruelty_free' : 'pets'}
          </span>
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900">{animal.tag_name}</h1>
          <p className="text-gray-500 font-medium capitalize">{animal.species} • {animal.breed || 'Local'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100 pb-3">
             <CardTitle className="text-sm uppercase tracking-wider text-gray-500">Identity & Status</CardTitle>
          </CardHeader>
          <CardContent className="p-5 flex flex-col gap-4">
             <div>
                <span className="block text-xs font-bold text-gray-400 uppercase mb-1">Age</span>
                <span className="font-bold text-gray-900 text-lg">{animal.age_months ? `${Math.round(animal.age_months / 12)} Years` : 'Unknown'}</span>
             </div>
             <div>
                <span className="block text-xs font-bold text-gray-400 uppercase mb-1">Current Health</span>
                <Badge variant={animal.health === 'Healthy' ? 'default' : 'destructive'} className={animal.health === 'Healthy' ? 'bg-green-100 text-green-800 hover:bg-green-100 border-none' : ''}>
                  {animal.health || 'Unknown'}
                </Badge>
             </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm md:col-span-2 border border-blue-100">
           <CardHeader className="bg-blue-50 border-b border-blue-100 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm uppercase tracking-wider text-blue-800 font-bold flex items-center gap-2">
                 <span className="material-symbols-outlined text-[18px]">medical_information</span>
                 Health History & Reports
              </CardTitle>
              <Link to="/report/new" className="text-xs font-bold bg-white text-blue-700 px-3 py-1 rounded border border-blue-200 hover:bg-blue-100 transition-colors">
                + New Report
              </Link>
           </CardHeader>
           <CardContent className="p-0">
             {reports.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No health issues reported for this animal.
                </div>
             ) : (
                <div className="flex flex-col divide-y divide-gray-100">
                   {reports.map(report => (
                     <div key={report.id} className="p-5 flex justify-between items-center hover:bg-gray-50 transition-colors">
                        <div>
                          <h4 className="font-bold text-gray-900 mb-1">{report.title}</h4>
                          <p className="text-xs text-gray-500 flex items-center gap-2">
                             <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                             {new Date(report.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant={report.status === 'resolved' ? 'default' : 'secondary'} className="uppercase text-[10px]">
                            {report.status.replace('_', ' ')}
                          </Badge>
                          <Link to={`/case/${report.id}`} className="text-blue-600 font-bold text-sm hover:underline">View Case</Link>
                        </div>
                     </div>
                   ))}
                </div>
             )}
           </CardContent>
        </Card>
      </div>
    </div>
  );
};
