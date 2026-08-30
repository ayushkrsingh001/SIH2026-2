import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabaseClient';
import { useTranslation } from 'react-i18next';

export const RecordVaccination = () => {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { t } = useTranslation();
  
  const [animals, setAnimals] = useState<any[]>([]);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('');
  const [vaccineName, setVaccineName] = useState('');
  const [diseaseName, setDiseaseName] = useState('');
  const [vaccinationDate, setVaccinationDate] = useState(new Date().toISOString().split('T')[0]);
  const [nextDueDate, setNextDueDate] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<any>(null);

  // Vet profile info
  const [vetInfo, setVetInfo] = useState({ full_name: '', clinic_name: '', district: '', state: '' });

  useEffect(() => {
    if (!user) return;
    
    // Fetch all animals for the select box (in a real app, maybe search by ID, but for hackathon demo, we list them or fetch all)
    supabase.from('animals').select('id, tag_name, species, owner_id, profiles!animals_owner_id_fkey(full_name)').then(({ data }) => {
      if (data) setAnimals(data);
    });

    // Fetch vet profile info
    supabase.from('profiles').select('full_name, vet_clinic_name, district, state').eq('id', user.id).single().then(({ data }) => {
      if (data) {
        setVetInfo({
          full_name: data.full_name || '',
          clinic_name: data.vet_clinic_name || 'Government Veterinary Dispensary',
          district: data.district || '',
          state: data.state || ''
        });
      }
    });
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimalId) { alert("Please select an animal"); return; }
    if (!vaccineName.trim() || !diseaseName.trim() || !vaccinationDate) { alert("Please fill in all required fields"); return; }
    
    setSubmitting(true);
    
    try {
      const animal = animals.find(a => a.id === selectedAnimalId);
      
      const certificateId = `PVR-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      const location = `${vetInfo.district}, ${vetInfo.state}`.replace(/^, | , $/g, '');

      const payload = {
        animal_id: selectedAnimalId,
        farmer_id: animal?.owner_id,
        vaccine_name: vaccineName,
        disease: diseaseName,
        vaccination_date: vaccinationDate,
        next_due_date: nextDueDate || null,
        status: 'COMPLETED',
        vet_id: user?.id,
        vet_name: vetInfo.full_name,
        clinic_name: vetInfo.clinic_name,
        location: location,
        certificate_id: certificateId
      };

      const { data: record, error } = await supabase.from('vaccinations').insert([payload]).select().single();

      if (error) throw error;

      // Notify farmer
      if (animal?.owner_id) {
         await supabase.from('notifications').insert([{
            recipient_id: animal.owner_id,
            sender_id: user?.id,
            type: 'vaccination_completed',
            title: '💉 Vaccination Completed',
            message: `Vaccination (${vaccineName}) has been recorded for ${animal?.tag_name}. Certificate ID: ${certificateId}`,
            reference_type: 'vaccination',
            reference_id: record.id
         }]);
      }

      setSubmittedData(record);
      setSubmitting(false);
      
    } catch (e: any) {
      console.error(e);
      alert('Error recording vaccination: ' + (e.message || 'Unknown error'));
      setSubmitting(false);
    }
  };

  // Success Screen
  if (submittedData) {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-6 py-16 max-w-lg mx-auto text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-green-600 text-5xl">verified</span>
        </div>
        <h2 className="text-3xl font-black text-gray-900">Vaccination Recorded Successfully</h2>
        
        <div className="bg-white border border-gray-200 p-6 rounded-xl w-full text-left shadow-sm mt-4">
          <p className="text-sm text-gray-500 font-bold uppercase tracking-wide mb-1">Certificate ID</p>
          <p className="text-2xl font-black text-[#004c22] mb-4">{submittedData.certificate_id}</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
               <p className="text-xs text-gray-500 font-bold uppercase mb-1">Vaccine</p>
               <p className="font-bold text-gray-900">{submittedData.vaccine_name}</p>
            </div>
            <div>
               <p className="text-xs text-gray-500 font-bold uppercase mb-1">Date</p>
               <p className="font-bold text-gray-900">{new Date(submittedData.vaccination_date).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4 w-full mt-4">
          <button 
            onClick={() => navigate('/vet/portal')} 
            className="flex-1 bg-gray-100 text-gray-700 font-bold px-6 py-3 rounded-xl hover:bg-gray-200 transition-colors"
          >
            {t('back_to_dashboard')}
          </button>
          <button 
            onClick={() => {
              setSubmittedData(null);
              setVaccineName('');
              setDiseaseName('');
              setNextDueDate('');
              setSelectedAnimalId('');
            }} 
            className="flex-1 bg-[#004c22] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#003818] transition-colors"
          >
            Record Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 max-w-3xl mx-auto">
      <button 
        onClick={() => navigate('/vet/portal')}
        className="flex items-center gap-1 text-gray-500 hover:text-[#004c22] font-bold transition-colors w-fit"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        {t('back_to_dashboard')}
      </button>
      
      <div>
        <h2 className="text-3xl font-black text-gray-900 mb-2 flex items-center gap-3">
          <span className="material-symbols-outlined text-[#004c22] text-4xl bg-green-50 p-2 rounded-xl">vaccines</span>
          Record Vaccination
        </h2>
        <p className="text-gray-500">
          Mark a vaccination as completed for an animal. This will generate a digital certificate for the farmer.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        
        <Card className="shadow-sm border-t-4 border-t-[#004c22]">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-[#004c22]">pets</span>
              Animal Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">Select Animal <span className="text-red-500">*</span></label>
            <select 
              required 
              value={selectedAnimalId} 
              onChange={e => setSelectedAnimalId(e.target.value)}
              className="flex w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm focus:border-[#004c22] focus:outline-none focus:ring-2 focus:ring-[#004c22]/20"
            >
              <option value="">-- Select Animal --</option>
              {animals.map(a => (
                <option key={a.id} value={a.id}>{a.tag_name} — {a.species} (Farmer: {a.profiles?.full_name || 'Unknown'})</option>
              ))}
            </select>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-blue-600">medical_services</span>
              Vaccination Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Disease / Preventive <span className="text-red-500">*</span></label>
                <Input 
                  value={diseaseName} 
                  onChange={e => setDiseaseName(e.target.value)} 
                  placeholder="e.g., Foot and Mouth Disease (FMD)" 
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Vaccine Name <span className="text-red-500">*</span></label>
                <Input 
                  value={vaccineName} 
                  onChange={e => setVaccineName(e.target.value)} 
                  placeholder="e.g., Raksha Ovac" 
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Vaccination Date <span className="text-red-500">*</span></label>
                <Input 
                  type="date"
                  value={vaccinationDate} 
                  onChange={e => setVaccinationDate(e.target.value)} 
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Next Due Date <span className="text-gray-400 font-normal">(Optional)</span></label>
                <Input 
                  type="date"
                  value={nextDueDate} 
                  onChange={e => setNextDueDate(e.target.value)} 
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-orange-600">account_circle</span>
              Veterinary Officer
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-xl">
                Dr
              </div>
              <div>
                <p className="font-bold text-blue-900">Dr. {vetInfo.full_name || 'Veterinarian'}</p>
                <p className="text-sm text-blue-700">{vetInfo.clinic_name}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">info</span>
              This information will be printed on the Digital Vaccination Certificate.
            </p>
          </CardContent>
        </Card>

        <Button 
          type="submit" 
          size="lg" 
          className="w-full bg-[#004c22] hover:bg-[#003818] text-white font-black text-lg py-4 rounded-xl shadow-lg flex items-center justify-center gap-3" 
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="material-symbols-outlined animate-spin">sync</span>
              Saving Record...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-2xl">check_circle</span>
              MARK VACCINATION AS COMPLETED
            </>
          )}
        </Button>
      </form>
    </div>
  );
};
