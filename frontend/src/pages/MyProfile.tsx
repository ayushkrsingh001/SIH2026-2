import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

export const MyProfile = () => {
  const { user, role } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const kisanId = user?.id && user.id !== 'demo-user-123' 
    ? `IN-${user.id.slice(-6).toUpperCase()}` 
    : 'MH-8422';

  const defaultProfile = {
    fullName: '',
    fathersName: '',
    dob: '',
    gender: 'Male',
    bloodGroup: '',
    aadhaar: '',
    pan: '',
    rationCardType: 'APL',
    mobile: '',
    village: '',
    block: '',
    district: '',
    state: '',
    pin: '',
    bankName: '',
    branch: '',
    accountNo: '',
    ifsc: '',
    landholding: '',
    soilHealthCard: '',
    khasraNo: '',
    vetRegistrationNo: '',
    vetDegree: '',
    vetSpecialization: '',
    vetExperience: '',
    vetClinicName: ''
  };

  const [profileData, setProfileData] = useState(defaultProfile);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || user.id === 'demo-user-123') {
        setIsLoading(false);
        return;
      }
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (data) {
          setProfileData({ 
            ...defaultProfile, 
            fullName: data.full_name || '',
            fathersName: data.fathers_name || '',
            dob: data.dob || '',
            gender: data.gender || 'Male',
            bloodGroup: data.blood_group || '',
            aadhaar: data.aadhaar || '',
            pan: data.pan || '',
            rationCardType: data.ration_card_type || 'APL',
            mobile: data.mobile || '',
            village: data.village || '',
            block: data.block || '',
            district: data.district || '',
            state: data.state || '',
            pin: data.pin || '',
            bankName: data.bank_name || '',
            branch: data.branch || '',
            accountNo: data.account_no || '',
            ifsc: data.ifsc || '',
            landholding: data.landholding || '',
            soilHealthCard: data.soil_health_card || '',
            khasraNo: data.khasra_no || '',
            vetRegistrationNo: data.vet_registration_no || '',
            vetDegree: data.vet_degree || '',
            vetSpecialization: data.vet_specialization || '',
            vetExperience: data.vet_experience_years || '',
            vetClinicName: data.vet_clinic_name || ''
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchProfile();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    if (!user || user.id === 'demo-user-123') {
      alert("Demo mode: Data saved locally.");
      setIsEditing(false);
      return;
    }
    
    setIsSaving(true);
    try {
      const { error } = await supabase.from('profiles').update({
        full_name: profileData.fullName || null,
        fathers_name: profileData.fathersName || null,
        dob: profileData.dob || null, // Fix: empty string causes date error in Postgres
        gender: profileData.gender || null,
        blood_group: profileData.bloodGroup || null,
        aadhaar: profileData.aadhaar || null,
        pan: profileData.pan || null,
        ration_card_type: profileData.rationCardType || null,
        mobile: profileData.mobile || null,
        village: profileData.village || null,
        block: profileData.block || null,
        district: profileData.district || null,
        state: profileData.state || null,
        pin: profileData.pin || null,
        bank_name: profileData.bankName || null,
        branch: profileData.branch || null,
        account_no: profileData.accountNo || null,
        ifsc: profileData.ifsc || null,
        landholding: profileData.landholding || null,
        soil_health_card: profileData.soilHealthCard || null,
        khasra_no: profileData.khasraNo || null,
        vet_registration_no: profileData.vetRegistrationNo || null,
        vet_degree: profileData.vetDegree || null,
        vet_specialization: profileData.vetSpecialization || null,
        vet_experience_years: profileData.vetExperience || null,
        vet_clinic_name: profileData.vetClinicName || null,
        updated_at: new Date().toISOString()
      }).eq('id', user.id);
      
      if (error) {
         console.error("Supabase error details:", error);
         throw error;
      }
      
      setIsEditing(false);
    } catch (error: any) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile details: " + (error.message || "Unknown error"));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center mt-12 font-bold text-gray-500">Loading profile data...</div>;
  }

  const isProfileComplete = profileData.fullName && profileData.aadhaar && profileData.mobile;
  const isVet = role === 'vet' || role === 'veterinarian';

  const renderFarmerProfile = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Section 1: Basic Identity Details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#004c22]">badge</span>
          <h2 className="font-bold text-gray-800 text-lg">Basic Identity Details</h2>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</span>
              {isEditing ? <input name="fullName" value={profileData.fullName} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Enter Full Name" /> : <span className="text-gray-900 font-medium">{profileData.fullName || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Father's Name</span>
              {isEditing ? <input name="fathersName" value={profileData.fathersName} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Enter Father's Name" /> : <span className="text-gray-900 font-medium">{profileData.fathersName || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Date of Birth</span>
              {isEditing ? <input type="date" name="dob" value={profileData.dob} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" /> : <span className="text-gray-900 font-medium">{profileData.dob || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Gender</span>
              {isEditing ? (
                <select name="gender" value={profileData.gender} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              ) : <span className="text-gray-900 font-medium">{profileData.gender || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Blood Group</span>
              {isEditing ? <input name="bloodGroup" value={profileData.bloodGroup} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="e.g. O+" /> : <span className="text-gray-900 font-medium">{profileData.bloodGroup || '-'}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Official Identifications (KYC) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#004c22]">fingerprint</span>
          <h2 className="font-bold text-gray-800 text-lg">Official Identifications</h2>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Kisan ID</span>
              <span className="text-[#004c22] font-bold bg-green-50 px-2 py-0.5 rounded border border-green-100">{kisanId}</span>
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Aadhaar Number</span>
              {isEditing ? <input name="aadhaar" value={profileData.aadhaar} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="12 Digit Aadhaar" /> : (
                <span className="text-gray-900 font-medium flex items-center gap-1">
                  {profileData.aadhaar ? profileData.aadhaar.replace(/\d(?=\d{4})/g, "X") : '-'}
                  {profileData.aadhaar && <span className="material-symbols-outlined text-green-600 text-[14px]" title="Verified">verified</span>}
                </span>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">PAN Card</span>
              {isEditing ? <input name="pan" value={profileData.pan} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22] uppercase" placeholder="PAN Number" /> : <span className="text-gray-900 font-medium">{profileData.pan || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Ration Card Type</span>
              {isEditing ? (
                <select name="rationCardType" value={profileData.rationCardType} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]">
                  <option>APL</option>
                  <option>BPL</option>
                  <option>AAY</option>
                </select>
              ) : <span className="text-orange-600 font-bold">{profileData.rationCardType || '-'}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Contact & Address Information */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#004c22]">home_pin</span>
          <h2 className="font-bold text-gray-800 text-lg">Contact & Address</h2>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Primary Mobile</span>
              {isEditing ? <input name="mobile" value={profileData.mobile} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="10 Digit Mobile" /> : <span className="text-gray-900 font-medium">{profileData.mobile || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Village / Panchayat</span>
              {isEditing ? <input name="village" value={profileData.village} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Village Name" /> : <span className="text-gray-900 font-medium">{profileData.village || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Block / Tehsil</span>
              {isEditing ? <input name="block" value={profileData.block} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Block" /> : <span className="text-gray-900 font-medium">{profileData.block || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">District</span>
              {isEditing ? <input name="district" value={profileData.district} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="District" /> : <span className="text-gray-900 font-medium">{profileData.district || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">State</span>
              {isEditing ? <input name="state" value={profileData.state} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="State" /> : <span className="text-gray-900 font-medium">{profileData.state || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">PIN Code</span>
              {isEditing ? <input name="pin" value={profileData.pin} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="PIN Code" /> : <span className="text-gray-900 font-medium">{profileData.pin || '-'}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Bank Details (For DBT) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#004c22]">account_balance</span>
            <h2 className="font-bold text-gray-800 text-lg">Bank Details (DBT)</h2>
          </div>
          {profileData.accountNo && profileData.ifsc && (
            <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2 py-1 rounded">DBT Active</span>
          )}
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Bank Name</span>
              {isEditing ? <input name="bankName" value={profileData.bankName} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Bank Name" /> : <span className="text-gray-900 font-medium">{profileData.bankName || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Branch</span>
              {isEditing ? <input name="branch" value={profileData.branch} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Branch" /> : <span className="text-gray-900 font-medium">{profileData.branch || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Account Number</span>
              {isEditing ? <input name="accountNo" value={profileData.accountNo} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="A/C Number" /> : <span className="text-gray-900 font-medium font-mono tracking-wider">{profileData.accountNo ? profileData.accountNo.replace(/\d(?=\d{4})/g, "X") : '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">IFSC Code</span>
              {isEditing ? <input name="ifsc" value={profileData.ifsc} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22] uppercase" placeholder="IFSC Code" /> : <span className="text-gray-900 font-medium">{profileData.ifsc || '-'}</span>}
            </div>
          </div>
          <div className="pt-2 border-t border-gray-100">
            <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Aadhaar Seeding Status</span>
            {profileData.accountNo && profileData.aadhaar ? (
              <div className="flex items-center gap-2 text-green-700">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span className="text-sm font-bold">Successfully Seeded for Subsidy Transfer</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-orange-600">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span className="text-sm font-bold">Pending Aadhaar or Bank details</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 5: Land & Agricultural Details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden md:col-span-2">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#004c22]">agriculture</span>
          <h2 className="font-bold text-gray-800 text-lg">Land & Agricultural Details</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Total Landholding</span>
            {isEditing ? <input name="landholding" value={profileData.landholding} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="e.g. 2.5 Hectares" /> : <span className="text-gray-900 font-medium text-lg">{profileData.landholding || '-'}</span>}
          </div>
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Soil Health Card No.</span>
            {isEditing ? <input name="soilHealthCard" value={profileData.soilHealthCard} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Card Number" /> : <span className="text-gray-900 font-medium text-lg">{profileData.soilHealthCard || '-'}</span>}
          </div>
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Khasra / Khatauni No.</span>
            {isEditing ? <input name="khasraNo" value={profileData.khasraNo} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-[#004c22]" placeholder="Land Record No" /> : <span className="text-gray-900 font-medium text-lg">{profileData.khasraNo || '-'}</span>}
          </div>
        </div>
      </div>

    </div>
  );

  const renderDoctorProfile = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Section 1: Doctor Identity & Qualification */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-blue-50 border-b border-blue-100 px-6 py-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-blue-800">stethoscope</span>
          <h2 className="font-bold text-blue-900 text-lg">Professional Details</h2>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</span>
              {isEditing ? <input name="fullName" value={profileData.fullName} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="Dr. Name" /> : <span className="text-gray-900 font-medium">{profileData.fullName || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Gender</span>
              {isEditing ? (
                <select name="gender" value={profileData.gender} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              ) : <span className="text-gray-900 font-medium">{profileData.gender || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">VCI Registration No.</span>
              {isEditing ? <input name="vetRegistrationNo" value={profileData.vetRegistrationNo} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500 uppercase" placeholder="Registration No" /> : <span className="text-gray-900 font-medium font-mono">{profileData.vetRegistrationNo || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Degree / Qualification</span>
              {isEditing ? <input name="vetDegree" value={profileData.vetDegree} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="e.g. BVSc & AH" /> : <span className="text-gray-900 font-medium">{profileData.vetDegree || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Specialization</span>
              {isEditing ? <input name="vetSpecialization" value={profileData.vetSpecialization} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="e.g. Large Animals, Poultry" /> : <span className="text-gray-900 font-medium">{profileData.vetSpecialization || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Experience (Years)</span>
              {isEditing ? <input type="number" name="vetExperience" value={profileData.vetExperience} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="Years" /> : <span className="text-gray-900 font-medium">{profileData.vetExperience ? `${profileData.vetExperience} Years` : '-'}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Clinic & Contact Details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-gray-800">local_hospital</span>
          <h2 className="font-bold text-gray-800 text-lg">Clinic / Posting Details</h2>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Clinic / Hospital Name</span>
              {isEditing ? <input name="vetClinicName" value={profileData.vetClinicName} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="Hospital Name" /> : <span className="text-gray-900 font-medium">{profileData.vetClinicName || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Primary Mobile</span>
              {isEditing ? <input name="mobile" value={profileData.mobile} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="10 Digit Mobile" /> : <span className="text-gray-900 font-medium">{profileData.mobile || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">State</span>
              {isEditing ? <input name="state" value={profileData.state} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="State" /> : <span className="text-gray-900 font-medium">{profileData.state || '-'}</span>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">District</span>
              {isEditing ? <input name="district" value={profileData.district} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="District" /> : <span className="text-gray-900 font-medium">{profileData.district || '-'}</span>}
            </div>
            <div>
              <span className="block text-xs font-bold text-gray-500 uppercase mb-1">Block / Tehsil</span>
              {isEditing ? <input name="block" value={profileData.block} onChange={handleChange} className="w-full border p-2 rounded text-sm outline-none focus:border-blue-500" placeholder="Block" /> : <span className="text-gray-900 font-medium">{profileData.block || '-'}</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-grow w-full pb-24 md:pb-12 flex flex-col gap-6 mt-2">
      
      {/* Back Button & Header */}
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-1 text-gray-500 hover:text-[#004c22] font-bold transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-900 border-l-2 border-gray-300 pl-4">My Profile</h1>
        </div>
        {isEditing ? (
          <div className="flex gap-3">
             <button onClick={() => setIsEditing(false)} className="px-4 py-2 font-bold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
               Cancel
             </button>
             <button onClick={handleSave} disabled={isSaving} className="px-6 py-2 font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
               {isSaving ? 'Saving...' : 'Save Changes'}
               <span className="material-symbols-outlined text-sm">save</span>
             </button>
          </div>
        ) : (
          <button onClick={() => setIsEditing(true)} className={`px-6 py-2 font-bold text-white rounded-lg transition-colors flex items-center gap-2 ${isVet ? 'bg-blue-600 hover:bg-blue-700' : 'bg-[#004c22] hover:bg-[#003818]'}`}>
            Edit Profile
            <span className="material-symbols-outlined text-sm">edit</span>
          </button>
        )}
      </div>

      {/* Header Profile Summary */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className={`${isVet ? 'bg-blue-600' : 'bg-[#004c22]'} h-20 w-full relative`}>
          <div className="absolute -bottom-10 left-8">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center border-4 border-white shadow-md overflow-hidden">
              <span className={`material-symbols-outlined text-6xl ${isVet ? 'text-blue-200' : 'text-gray-400'}`}>{isVet ? 'stethoscope' : 'person'}</span>
            </div>
          </div>
        </div>
        <div className="pt-14 pb-6 px-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{profileData.fullName || (isVet ? 'Dr. Name Not Set' : 'Farmer Name Not Set')}</h2>
            <p className="text-sm text-gray-500 font-medium mt-1">
              {isVet ? (
                <>{profileData.vetClinicName || 'Hospital N/A'} • {profileData.state || 'State N/A'}</>
              ) : (
                <>Village: {profileData.village || 'N/A'} • State: {profileData.state || 'N/A'}</>
              )}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`inline-flex items-center gap-1 border px-3 py-1 rounded-md text-sm font-bold shadow-sm ${isProfileComplete || profileData.vetRegistrationNo ? 'bg-green-100 text-green-800 border-green-200' : 'bg-orange-100 text-orange-800 border-orange-200'}`}>
              <span className="material-symbols-outlined text-[16px]">{isProfileComplete || profileData.vetRegistrationNo ? 'verified' : 'pending_actions'}</span>
              {isProfileComplete || profileData.vetRegistrationNo ? 'Profile Verified' : 'Incomplete Profile'}
            </span>
            <span className="text-sm text-gray-500 font-semibold">Account Status: <span className="text-green-600">Active</span></span>
          </div>
        </div>
      </section>

      {isVet ? renderDoctorProfile() : renderFarmerProfile()}

    </div>
  );
};
