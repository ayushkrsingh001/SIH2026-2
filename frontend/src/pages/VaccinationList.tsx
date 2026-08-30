import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { VaccinationCertificateModal } from '../components/VaccinationCertificateModal';

export const VaccinationList = ({ animalId, readOnly = false }: { animalId?: string, readOnly?: boolean }) => {
  const [vaccinations, setVaccinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVaccination, setSelectedVaccination] = useState<any>(null);
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVax = async () => {
      setLoading(true);
      
      let query = supabase
        .from('vaccinations')
        .select(`
          *,
          animal:animals(id, tag_name, species)
        `)
        .order('vaccination_date', { ascending: false });

      if (animalId) {
        query = query.eq('animal_id', animalId);
      } else {
        // Fetch for all animals owned by current user
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user) {
          query = query.eq('farmer_id', userData.user.id);
        }
      }

      const { data, error } = await query;
      
      if (!error && data) {
        setVaccinations(data);
      } else {
        console.error("Error fetching vaccinations:", error);
      }
      
      setLoading(false);
    };
    fetchVax();
  }, [animalId]);

  return (
    <div className="w-full flex flex-col gap-8">
      <div>
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-gray-500 hover:text-[#004c22] font-bold transition-colors w-fit mb-4"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          {t('back_to_dashboard')}
        </button>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">{t('vaccination_records')}</h1>
        <p className="text-gray-500">{t('vaccination_records_subtitle')}</p>
      </div>
      
      {loading ? (
        <div className="text-center p-12 text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">{t('loading')}</div>
      ) : vaccinations.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-on-surface-variant">
            {t('no_vaccination_records')}
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4 relative">
          {/* Vertical Timeline Line */}
          <div className="absolute left-8 top-4 bottom-4 w-0.5 bg-gray-200 hidden md:block"></div>
          
          {vaccinations.map(v => {
            const isCompleted = v.status === 'COMPLETED';
            const hasNextDue = v.next_due_date && new Date(v.next_due_date) > new Date();
            const daysToDue = hasNextDue 
              ? Math.ceil((new Date(v.next_due_date).getTime() - new Date().getTime()) / (1000 * 3600 * 24))
              : -1;
              
            return (
              <div key={v.id} className="relative flex flex-col md:flex-row md:items-start gap-4">
                
                {/* Timeline Dot */}
                <div className="hidden md:flex mt-6 shrink-0 w-16 justify-center z-10 relative bg-surface">
                   <div className={`w-4 h-4 rounded-full border-4 border-white shadow-sm ${isCompleted ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                </div>

                <Card className={`flex-1 transition-shadow hover:shadow-md ${isCompleted ? 'border-gray-200' : 'border-orange-300'}`}>
                  <CardContent className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant={isCompleted ? 'outline' : 'default'} className={`px-3 py-1 text-xs font-bold tracking-wider uppercase ${isCompleted ? 'bg-green-50 text-green-700 border-green-200' : ''}`}>
                          {isCompleted ? (
                            <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">check_circle</span> COMPLETED</span>
                          ) : (
                            'UPCOMING'
                          )}
                        </Badge>
                        <span className="text-sm font-bold text-gray-500 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                          {new Date(v.vaccination_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      
                      <h3 className="font-black text-2xl text-gray-900 mb-1">{v.vaccine_name} <span className="text-lg font-bold text-gray-500">({v.disease})</span></h3>
                      
                      <p className="text-gray-600 font-medium">
                        Animal: <strong>{v.animal?.tag_name}</strong> ({v.animal?.species})
                      </p>
                      
                      {isCompleted && (
                        <p className="text-sm text-gray-500 mt-2 flex items-center gap-1 font-medium">
                          <span className="material-symbols-outlined text-[16px] text-blue-500">medical_services</span>
                          Dr. {v.vet_name}
                        </p>
                      )}

                      {hasNextDue && (
                        <div className="mt-3 bg-orange-50 border border-orange-100 p-2.5 rounded-lg flex items-center gap-2 text-sm text-orange-800 font-bold w-fit">
                          <span className="material-symbols-outlined text-orange-500 animate-pulse">notifications_active</span>
                          Next Due: {new Date(v.next_due_date).toLocaleDateString()}
                          <span className="bg-orange-500 text-white px-2 py-0.5 rounded text-xs ml-2">in {daysToDue} days</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-shrink-0 w-full md:w-auto">
                      {isCompleted && (
                        <Button 
                          onClick={() => setSelectedVaccination(v)}
                          variant="outline"
                          className="w-full border-[#004c22] text-[#004c22] hover:bg-green-50 font-bold py-5 flex items-center justify-center gap-2"
                        >
                          <span className="material-symbols-outlined">receipt_long</span>
                          VIEW CERTIFICATE
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      )}
      
      {selectedVaccination && (
        <VaccinationCertificateModal 
          vaccination={selectedVaccination} 
          onClose={() => setSelectedVaccination(null)} 
        />
      )}
    </div>
  );
};
