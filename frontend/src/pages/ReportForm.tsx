import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabaseClient';
import { useTranslation } from 'react-i18next';

const DISEASE_OPTIONS = [
  'Fever',
  'Foot and Mouth Disease (FMD)',
  'Mastitis',
  'Lumpy Skin Disease',
  'Diarrhea',
  'Loss of Appetite',
  'Cough / Respiratory Issue',
  'Skin Infection',
  'Bloat / Tympany',
  'Black Quarter (BQ)',
  'Haemorrhagic Septicaemia (HS)',
  'Brucellosis',
  'Theileriosis',
  'Other'
];

const SYMPTOM_OPTIONS = [
  'Fever',
  'Loss of appetite',
  'Swelling',
  'Cough',
  'Weakness / Lethargy',
  'Diarrhea',
  'Skin lesions / Rashes',
  'Difficulty walking / Lameness',
  'Reduced milk production',
  'Nasal discharge',
  'Eye discharge',
  'Salivation / Drooling',
  'Shivering / Tremors',
  'Bloated abdomen',
  'Wounds / Injuries'
];

export const ReportForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { t } = useTranslation();
  
  const { diseaseId, diseaseName: aiDiseaseName } = location.state || {};
  
  const [animals, setAnimals] = useState<any[]>([]);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('');
  const [diseaseName, setDiseaseName] = useState(aiDiseaseName || '');
  const [customDisease, setCustomDisease] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('high');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Farmer profile location
  const [farmerLocation, setFarmerLocation] = useState({ village: '', district: '', state: '' });

  useEffect(() => {
    if (!user) return;
    
    // Fetch animals
    supabase.from('animals').select('*').eq('owner_id', user.id).then(({ data }) => {
      if (data) setAnimals(data);
    });

    // Fetch farmer profile location
    supabase.from('profiles').select('village, district, state').eq('id', user.id).single().then(({ data }) => {
      if (data) {
        setFarmerLocation({
          village: data.village || '',
          district: data.district || '',
          state: data.state || ''
        });
      }
    });
  }, [user]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const getFinalDiseaseName = () => {
    if (diseaseName === 'Other') return customDisease || 'Unknown Condition';
    return diseaseName || aiDiseaseName || 'Health Issue';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnimalId) { alert("Please select an animal"); return; }
    if (!diseaseName && !aiDiseaseName) { alert("Please select a disease/problem"); return; }
    if (selectedSymptoms.length === 0) { alert("Please select at least one symptom"); return; }
    if (!description.trim()) { alert("Please describe the problem"); return; }
    
    setSubmitting(true);
    
    try {
      const animal = animals.find(a => a.id === selectedAnimalId);
      const finalDisease = getFinalDiseaseName();
      const reportTitle = `${finalDisease} - ${animal?.tag_name || 'Animal'}`;
      
      // Upload photo if present
      let imageUrl = null;
      if (photo) {
        const fileExt = photo.name.split('.').pop();
        const fileName = `${user?.id}/${Date.now()}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('disease-photos')
          .upload(fileName, photo);
        
        if (uploadError) {
          console.error('Photo upload error:', uploadError);
          // Continue without photo
        } else {
          const { data: urlData } = supabase.storage.from('disease-photos').getPublicUrl(fileName);
          imageUrl = urlData?.publicUrl || null;
        }
      }

      // Get geolocation with fallback to profile
      let lat = null, lng = null;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch (geoErr) {
        console.warn('Geolocation not available, using profile location fallback:', geoErr);
        // Fallback to profile location if available
        if (user) {
          const { data: profile } = await supabase.from('profiles').select('latitude, longitude').eq('id', user.id).single();
          if (profile) {
            lat = profile.latitude;
            lng = profile.longitude;
          }
        }
      }

      // Insert report
      const { data: report, error } = await supabase.from('disease_reports').insert([{
        farmer_id: user?.id,
        animal_id: selectedAnimalId,
        title: reportTitle,
        disease_name: finalDisease,
        symptoms: selectedSymptoms,
        description: description,
        severity: severity,
        image_url: imageUrl,
        location: lat && lng ? `${lat},${lng}` : null,
        latitude: lat,
        longitude: lng,
        district: farmerLocation.district || null,
        state: farmerLocation.state || null,
        status: 'open'
      }]).select().single();

      if (error) throw error;

      // --- OUTBREAK DETECTION LOGIC ---
      if (lat && lng) {
        try {
          const { data: thresholdData, error: thresholdError } = await supabase.rpc('check_outbreak_threshold', {
            p_disease: finalDisease,
            p_lat: lat,
            p_lng: lng,
            p_radius_km: 5,
            p_hours_window: 48
          });

          if (!thresholdError && thresholdData && thresholdData.length > 0) {
            const { total_reports } = thresholdData[0];
            
            // DEMO FIX: Trigger outbreak on just 1 report for testing purposes (normally 3)
            if (total_reports >= 1) {
              const riskLevel = total_reports > 5 ? 'HIGH' : 'ELEVATED';
              
              // Upsert outbreak
              await supabase.from('potential_outbreaks').insert([{
                 disease: finalDisease,
                 center_latitude: lat,
                 center_longitude: lng,
                 radius_km: 5,
                 report_count: total_reports,
                 risk_level: riskLevel,
                 status: 'POTENTIAL_OUTBREAK',
                 district: farmerLocation.district || null
              }]);

              // --- NOTIFY NEARBY FARMERS ---
              const { data: allFarmers } = await supabase
                .from('profiles')
                .select('id, latitude, longitude')
                .eq('role', 'farmer')
                .neq('id', user?.id) // DO NOT notify the farmer who just reported it
                .not('latitude', 'is', null);

              if (allFarmers && allFarmers.length > 0) {
                const notificationsToInsert: any[] = [];
                for (const f of allFarmers) {
                   if (f.latitude && f.longitude) {
                     // Haversine
                     const R = 6371;
                     const dLat = (f.latitude - lat) * Math.PI / 180;
                     const dLon = (f.longitude - lng) * Math.PI / 180;
                     const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                               Math.cos(lat * Math.PI / 180) * Math.cos(f.latitude * Math.PI / 180) *
                               Math.sin(dLon/2) * Math.sin(dLon/2);
                     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                     const dist = R * c;

                     if (dist <= 5) { // 5km radius
                        notificationsToInsert.push({
                          recipient_id: f.id,
                          sender_id: user?.id,
                          type: 'alert',
                          title: `🚨 AREA ALERT: ${finalDisease}`,
                          message: `Potential cases of ${finalDisease} have been reported approx ${dist.toFixed(1)} km from your location. Please secure your livestock.`,
                          reference_type: 'outbreak'
                        });
                     }
                   }
                }
                
                if (notificationsToInsert.length > 0) {
                  await supabase.from('notifications').insert(notificationsToInsert);
                }
              }
              // --- END NOTIFY NEARBY FARMERS ---
            }
          }
        } catch (outbreakErr) {
          console.error("Failed to check outbreak threshold", outbreakErr);
        }
      } else {
        console.warn("Could not determine location to trigger outbreak logic.");
      }
      // --- END OUTBREAK DETECTION ---

      // Notify ALL vets (both roles)
      const { data: vets } = await supabase
        .from('profiles')
        .select('id')
        .in('role', ['veterinarian', 'vet']);
      
      if (vets && vets.length > 0) {
        const notifications = vets.map(vet => ({
          recipient_id: vet.id,
          sender_id: user?.id,
          type: 'disease_report',
          title: `🚨 New: ${finalDisease}`,
          message: `${animal?.tag_name} (${animal?.species}) reported by farmer. Severity: ${severity.toUpperCase()}. Location: ${farmerLocation.district || 'Unknown'}, ${farmerLocation.state || ''}`,
          reference_type: 'disease_report',
          reference_id: report.id
        }));
        await supabase.from('notifications').insert(notifications);
      }

      setSubmitted(true);
      setSubmitting(false);
      
    } catch (e: any) {
      console.error(e);
      alert('Error submitting report: ' + (e.message || 'Unknown error'));
      setSubmitting(false);
    }
  };

  const dashboardLink = role === 'veterinarian' || role === 'vet' ? '/vet/portal' : '/dashboard';

  // Success Screen
  if (submitted) {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-6 py-16 max-w-lg mx-auto text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined text-green-600 text-5xl">check_circle</span>
        </div>
        <h2 className="text-3xl font-black text-gray-900">{t('report_form_title')}</h2>
        <p className="text-gray-600 text-lg">
          {t('report_form_subtitle')}
        </p>
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl w-full text-left">
          <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-600">info</span>
            What happens next?
          </h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• A veterinarian will review your report</li>
            <li>• You'll receive a notification when they respond</li>
            <li>• You can chat directly with the assigned vet</li>
            <li>• Track your case status on your dashboard</li>
          </ul>
        </div>
        {severity === 'emergency' && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl w-full text-left">
            <p className="text-red-800 font-bold text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-red-600">warning</span>
              Emergency cases may require immediate local veterinary attention. Please contact your nearest vet clinic if the situation is critical.
            </p>
          </div>
        )}
        <button 
          onClick={() => navigate('/dashboard')} 
          className="bg-[#004c22] text-white font-bold px-8 py-3 rounded-xl hover:bg-[#003818] transition-colors w-full"
        >
          {t('back_to_dashboard')}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 max-w-3xl mx-auto">
      <button 
        onClick={() => window.location.href = dashboardLink}
        className="flex items-center gap-1 text-gray-500 hover:text-primary font-bold transition-colors w-fit"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        {t('back_to_dashboard')}
      </button>
      
      <div>
        <h2 className="text-3xl font-black text-gray-900 mb-2 flex items-center gap-3">
          <span className="material-symbols-outlined text-red-600 text-4xl bg-red-50 p-2 rounded-xl">medical_information</span>
          {t('report_form_title')}
        </h2>
        <p className="text-gray-500">
          {t('report_form_subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        
        {/* Step 1: Select Animal */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-[#004c22]">pets</span>
              {t('please_select_animal')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <select 
              required 
              value={selectedAnimalId} 
              onChange={e => setSelectedAnimalId(e.target.value)}
              className="flex w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm focus:border-[#004c22] focus:outline-none focus:ring-2 focus:ring-[#004c22]/20"
            >
              <option value="">-- Select an animal from your registry --</option>
              {animals.map(a => (
                <option key={a.id} value={a.id}>{a.tag_name} — {a.species} {a.breed ? `(${a.breed})` : ''}</option>
              ))}
            </select>
            {animals.length === 0 && (
              <p className="text-sm text-orange-600 mt-2 font-medium">No animals registered. Please register an animal first from your dashboard.</p>
            )}
          </CardContent>
        </Card>

        {/* Step 2: Disease / Problem */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-red-600">coronavirus</span>
              {t('please_select_disease')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-4">
            {aiDiseaseName && (
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-sm text-blue-800 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600">smart_toy</span>
                <span>AI Suspected: <strong>{aiDiseaseName}</strong> (Farmer-reported, not a confirmed diagnosis)</span>
              </div>
            )}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">What is the problem? <span className="text-red-500">*</span></label>
              <select 
                value={diseaseName} 
                onChange={e => setDiseaseName(e.target.value)}
                className="flex w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm focus:border-[#004c22] focus:outline-none focus:ring-2 focus:ring-[#004c22]/20"
              >
                <option value="">-- Select disease / problem --</option>
                {DISEASE_OPTIONS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            {diseaseName === 'Other' && (
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Describe the problem</label>
                <Input 
                  value={customDisease} 
                  onChange={e => setCustomDisease(e.target.value)} 
                  placeholder="Type the suspected disease or problem name" 
                  required
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 3: Symptoms */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-orange-600">checklist</span>
              {t('please_select_symptoms')} <span className="text-xs font-normal text-gray-400">(Select all that apply)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {SYMPTOM_OPTIONS.map(symptom => (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => toggleSymptom(symptom)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                    selectedSymptoms.includes(symptom)
                      ? 'bg-[#004c22] text-white border-[#004c22] shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">
                      {selectedSymptoms.includes(symptom) ? 'check_box' : 'check_box_outline_blank'}
                    </span>
                    {symptom}
                  </span>
                </button>
              ))}
            </div>
            {selectedSymptoms.length > 0 && (
              <p className="text-sm text-green-700 font-bold mt-3">{selectedSymptoms.length} symptom(s) selected</p>
            )}
          </CardContent>
        </Card>

        {/* Step 4: Description */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-blue-600">edit_note</span>
              {t('please_describe')}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <textarea 
              required
              className="flex w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm focus:border-[#004c22] focus:outline-none focus:ring-2 focus:ring-[#004c22]/20 min-h-[120px] resize-none"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe what is wrong in simple words. E.g. 'My buffalo has fever since yesterday and is not eating properly. She is also drooling a lot.'"
            />
          </CardContent>
        </Card>

        {/* Step 5: Photo Upload */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-purple-600">add_a_photo</span>
              Step 5: Upload Photo <span className="text-xs font-normal text-gray-400">(Optional)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col gap-4">
              <input 
                type="file" 
                accept="image/*" 
                capture="environment"
                onChange={handlePhotoChange}
                className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-[#004c22] file:text-white hover:file:bg-[#003818] file:cursor-pointer"
              />
              {photoPreview && (
                <div className="relative w-fit">
                  <img src={photoPreview} alt="Preview" className="rounded-xl border border-gray-200 max-h-48 object-cover shadow-sm" />
                  <button 
                    type="button" 
                    onClick={() => { setPhoto(null); setPhotoPreview(null); }}
                    className="absolute top-2 right-2 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Step 6: Severity */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-red-600">priority_high</span>
              Step 6: Severity Level
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { value: 'low', label: 'Low', color: 'green', icon: '🟢' },
                { value: 'medium', label: 'Moderate', color: 'yellow', icon: '🟡' },
                { value: 'high', label: 'High', color: 'orange', icon: '🟠' },
                { value: 'emergency', label: 'Emergency', color: 'red', icon: '🔴' },
              ].map(s => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSeverity(s.value)}
                  className={`p-4 rounded-xl text-center border-2 transition-all font-bold text-sm ${
                    severity === s.value
                      ? s.value === 'emergency' ? 'border-red-500 bg-red-50 text-red-800 ring-2 ring-red-200' 
                        : s.value === 'high' ? 'border-orange-500 bg-orange-50 text-orange-800 ring-2 ring-orange-200'
                        : s.value === 'medium' ? 'border-yellow-500 bg-yellow-50 text-yellow-800 ring-2 ring-yellow-200'
                        : 'border-green-500 bg-green-50 text-green-800 ring-2 ring-green-200'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-400'
                  }`}
                >
                  <span className="text-2xl block mb-1">{s.icon}</span>
                  {s.label}
                </button>
              ))}
            </div>
            {severity === 'emergency' && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3">
                <span className="material-symbols-outlined text-red-600 text-xl mt-0.5">warning</span>
                <p className="text-sm text-red-800 font-medium">
                  <strong>Emergency cases may require immediate local veterinary attention.</strong> If your animal's life is at risk, please contact your nearest veterinary clinic immediately while we process this report.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 7: Location */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-teal-600">location_on</span>
              Step 7: Your Location
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Village</label>
                <Input value={farmerLocation.village} onChange={e => setFarmerLocation({...farmerLocation, village: e.target.value})} placeholder="Village name" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">District</label>
                <Input value={farmerLocation.district} onChange={e => setFarmerLocation({...farmerLocation, district: e.target.value})} placeholder="District" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">State</label>
                <Input value={farmerLocation.state} onChange={e => setFarmerLocation({...farmerLocation, state: e.target.value})} placeholder="State" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">info</span>
              GPS coordinates will also be captured to help locate the nearest veterinarian.
            </p>
          </CardContent>
        </Card>

        {/* Submit */}
        <Button 
          type="submit" 
          size="lg" 
          className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-lg py-4 rounded-xl shadow-lg flex items-center justify-center gap-3" 
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="material-symbols-outlined animate-spin">sync</span>
              {t('submitting')}
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-2xl">send</span>
              {t('submit_report')}
            </>
          )}
        </Button>
      </form>
    </div>
  );
};
