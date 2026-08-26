import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';

export const FarmerDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [animals, setAnimals] = useState<any[]>([
    { id: 1, name: 'Ganga', species: 'Cow', breed: 'Gir', age: 4, health: 'Healthy', icon: 'cruelty_free' },
    { id: 2, name: 'Ramu', species: 'Buffalo', breed: 'Murrah', age: 3, health: 'Needs Checkup', icon: 'pets' },
  ]);
  const [reports, setReports] = useState<any[]>([]);

  // Fetch real animals from Firestore
  useEffect(() => {
    const fetchAnimals = async () => {
      if (!user || (user as any).id === 'demo-user-123') return; // Skip if using dummy demo user
      
      try {
        const { data, error } = await supabase
          .from('animals')
          .select('*')
          .eq('owner_id', user.id);
          
        if (error) throw error;

        if (data && data.length > 0) {
          const formattedAnimals = data.map((dbAnimal: any) => ({
            id: dbAnimal.id,
            name: dbAnimal.tag_name,
            species: dbAnimal.species.charAt(0).toUpperCase() + dbAnimal.species.slice(1),
            breed: dbAnimal.breed || 'Local',
            age: dbAnimal.age_months / 12,
            health: dbAnimal.health || 'Healthy',
            icon: dbAnimal.species.toLowerCase() === 'cow' ? 'cruelty_free' : 'pets'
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
        const { data, error } = await supabase
          .from('disease_reports')
          .select('*, profiles(full_name)')
          .eq('farmer_id', user.id)
          .order('created_at', { ascending: false });
          
        if (data) setReports(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchAnimals();
    fetchReports();
  }, [user]);

  const handleAddAnimal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const speciesInput = formData.get('species') as string;
    const dbSpecies = speciesInput.toLowerCase();
    
    const newLocalAnimal = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      species: speciesInput,
      breed: formData.get('breed') as string,
      age: Number(formData.get('age')),
      health: 'Healthy',
      icon: speciesInput === 'Cow' ? 'cruelty_free' : 'pets'
    };

    // If real user, save to Supabase
    if (user && (user as any).id !== 'demo-user-123') {
      const dbPayload = {
        owner_id: user.id,
        tag_name: newLocalAnimal.name,
        species: dbSpecies,
        breed: newLocalAnimal.breed,
        age_months: Math.round(newLocalAnimal.age * 12),
        created_at: new Date().toISOString()
      };
      
      try {
        const { data, error } = await supabase
          .from('animals')
          .insert([dbPayload])
          .select()
          .single();
          
        if (error) throw error;
        if (data) {
          newLocalAnimal.id = data.id;
        }
      } catch (error) {
        console.error("Failed to save to Supabase:", error);
        alert("Could not save to database. Falling back to local demo state.");
      }
    }

    setAnimals([newLocalAnimal, ...animals]);
    setIsModalOpen(false);
  };

  return (
    <div className="flex-grow w-full mx-auto pb-24 md:pb-12 flex flex-col gap-10">
      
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
                  Kisan ID: {user?.id && user.id !== 'demo-user-123' ? `IN-${user.id.slice(-6).toUpperCase()}` : 'MH-8422'}
                </div>
                <Link to="/profile" className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm">
                  <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                  My Account
                </Link>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-3 min-w-[200px]">
             <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-orange-600">thunderstorm</span>
                <p className="text-xs font-bold text-orange-800">{t('weather_alert')}</p>
             </div>
          </div>
        </div>
      </section>

      {/* Primary Actions (Government Action Panel) */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <span className="material-symbols-outlined text-3xl text-gray-400">inventory_2</span>
             <div>
                <h3 className="font-bold text-lg text-gray-800">Livestock Registry Database</h3>
                <p className="text-xs text-gray-500">National Animal Disease Control Programme</p>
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

      {/* Quick Actions Bento Grid */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl text-gray-900 font-black flex items-center gap-2 uppercase tracking-wider">
            <span className="material-symbols-outlined text-[#004c22] bg-green-50 p-1.5 rounded-lg">grid_view</span>
            E-Services Portal
          </h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <Link to="/symptoms" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-blue-600"></div>
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-blue-600 group-hover:text-white transition-colors duration-300">monitor_heart</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('check_health')}</span>
            <p className="text-sm text-gray-500 flex-grow">AI-powered symptom checker</p>
            <div className="mt-4 flex items-center text-blue-600 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Launch <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
            </div>
          </Link>

          {/* Card 2 */}
          <Link to="/vets/network" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-emerald-600"></div>
            <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-teal-600 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-teal-600 group-hover:text-white transition-colors duration-300">local_hospital</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('find_vet')}</span>
            <p className="text-sm text-gray-500 flex-grow">Connect with verified vets</p>
            <div className="mt-4 flex items-center text-teal-600 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Connect <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
            </div>
          </Link>

          {/* Card 3 */}
          <Link to="/report/new" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-red-700"></div>
            <div className="absolute top-4 right-4 bg-red-50 text-red-700 px-2.5 py-1 rounded-full font-bold text-[10px] uppercase shadow-sm flex items-center gap-1.5 border border-red-100">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
              Urgent
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-600 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-red-600 group-hover:text-white transition-colors duration-300">warning</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('report_outbreak')}</span>
            <p className="text-sm text-gray-500 flex-grow">Notify authorities immediately</p>
            <div className="mt-4 flex items-center text-red-600 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Report Now <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
            </div>
          </Link>

          {/* Card 4 */}
          <Link to="/vaccinations" className="group bg-white rounded-2xl p-6 flex flex-col hover:shadow-xl transition-all duration-300 shadow-sm border border-gray-100 hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-600"></div>
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-orange-500 transition-colors duration-300">
              <span className="material-symbols-outlined text-3xl text-orange-500 group-hover:text-white transition-colors duration-300">vaccines</span>
            </div>
            <span className="font-bold text-gray-900 text-lg mb-1">{t('vaccinations')}</span>
            <p className="text-sm text-gray-500 flex-grow">Upcoming FMD & Brucellosis dates</p>
            <div className="mt-4 flex items-center text-orange-500 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              View Schedule <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
            </div>
          </Link>
        </div>
      </section>

      {/* My Livestock Section */}
      <section>
        <h3 className="text-xl text-gray-900 mb-4 font-bold flex items-center gap-2 uppercase tracking-wide border-b-2 border-gray-200 pb-2">
          <span className="material-symbols-outlined text-[#004c22]">list_alt</span>
          {t('my_livestock')}
        </h3>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm uppercase tracking-wide border-b border-gray-200">
                  <th className="py-3 px-4 font-bold">Tag No. / Name</th>
                  <th className="py-3 px-4 font-bold">Species & Breed</th>
                  <th className="py-3 px-4 font-bold">Age</th>
                  <th className="py-3 px-4 font-bold">Health Status</th>
                  <th className="py-3 px-4 font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {animals.map((animal) => (
                  <tr key={animal.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center border border-green-100">
                          <span className="material-symbols-outlined text-sm text-[#004c22]">{animal.icon}</span>
                        </div>
                        <span className="font-bold text-gray-900">{animal.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {animal.species} • {animal.breed}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {animal.age} Yrs
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${animal.health === 'Healthy' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                        <span className="material-symbols-outlined text-[12px]">{animal.health === 'Healthy' ? 'check_circle' : 'error'}</span>
                        {animal.health}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Link to={`/animal/${animal.id}`} className="text-sm font-bold text-blue-600 hover:text-blue-800 underline">
                        View Record
                      </Link>
                    </td>
                  </tr>
                ))}
                {animals.length === 0 && (
                   <tr>
                     <td colSpan={5} className="py-8 text-center text-gray-500">
                        No animals registered yet. Click "Register New Animal" to add.
                     </td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* My Health Reports Section */}
      <section>
        <h3 className="text-xl text-gray-900 mb-4 font-bold flex items-center gap-2 uppercase tracking-wide border-b-2 border-gray-200 pb-2">
          <span className="material-symbols-outlined text-error">medical_information</span>
          My Health Reports
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report) => {
            const statusMap: Record<string, {color: string, label: string}> = {
              open: { color: 'bg-yellow-100 text-yellow-800', label: '🟠 Awaiting Vet' },
              viewed: { color: 'bg-blue-100 text-blue-800', label: '🔵 Viewed' },
              contacted: { color: 'bg-purple-100 text-purple-800', label: '🟣 Contacted' },
              in_progress: { color: 'bg-blue-100 text-blue-800', label: '🔵 Vet Reviewing' },
              resolved: { color: 'bg-green-100 text-green-800', label: '✅ Resolved' },
              closed: { color: 'bg-gray-100 text-gray-800', label: 'Closed' }
            };
            const st = statusMap[report.status] || statusMap['open'];
            
            return (
              <div key={report.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-gray-900 line-clamp-1">{report.title || report.disease_name || 'Health Report'}</h4>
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
                      }`}>{report.severity}</span>
                    )}
                  </div>
                  {report.assigned_vet_id && (
                    <span className="text-xs text-blue-600 font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">medical_services</span>
                      Assigned Vet
                    </span>
                  )}
                  <div className="flex gap-2 mt-2">
                    <Link to={`/case/${report.id}`} className="flex-1 text-center text-primary font-bold text-sm hover:underline bg-primary/5 py-2 rounded-lg">
                      View Case
                    </Link>
                    {(report.status === 'in_progress' || report.status === 'resolved') && (
                      <Link to={`/case/${report.id}`} className="flex-1 text-center text-[#004c22] font-bold text-sm hover:underline bg-green-50 py-2 rounded-lg flex items-center justify-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">chat</span>
                        Chat
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {reports.length === 0 && (
            <div className="col-span-full py-8 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              No health reports submitted yet. Use "Report Outbreak" to submit one.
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
                Register New Animal
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAddAnimal} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Animal Name / Tag No.</label>
                <input name="name" required type="text" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] focus:border-[#004c22] outline-none" placeholder="e.g. Ganga or TAG-102" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Species</label>
                  <select name="species" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none">
                    <option>Cow</option>
                    <option>Buffalo</option>
                    <option>Goat</option>
                    <option>Sheep</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Age (Years)</label>
                  <input name="age" required type="number" min="0" step="0.5" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none" placeholder="e.g. 3" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Breed (Optional)</label>
                <input name="breed" type="text" className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#004c22] outline-none" placeholder="e.g. Gir, Murrah" />
              </div>
              
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 font-bold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 font-bold text-white bg-[#004c22] rounded-lg hover:bg-[#003818] transition-colors">
                  Save Animal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
