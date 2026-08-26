import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabaseClient';

export const RoleSelection = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const selectRole = async (selectedRole: 'farmer' | 'veterinarian') => {
    if (!user) return;
    setLoading(true);
    
    try {
      const { error } = await supabase.from('profiles').insert([
        { 
          id: user.id, 
          role: selectedRole,
          full_name: user.user_metadata?.full_name || '',
        }
      ]);
      
      if (error) throw error;
      
      // Force reload to update auth context state cleanly
      window.location.href = selectedRole === 'farmer' ? '/dashboard' : '/vet/portal';
      
    } catch (e) {
      console.error(e);
      alert('Error setting role. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 min-h-[70vh]">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-primary mb-4">How will you use Pashu Rakshak?</h1>
        <p className="text-xl text-on-surface-variant">Please select your primary role to continue.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        
        {/* Farmer Card */}
        <div 
          onClick={() => !loading && selectRole('farmer')}
          className="bg-white border-2 border-transparent hover:border-primary cursor-pointer rounded-2xl p-8 flex flex-col items-center text-center shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-green-500"></div>
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-5xl text-green-600">agriculture</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">👨‍🌾 Farmer</h2>
          <p className="text-gray-600 mb-8 flex-grow">
            Manage your livestock, report health issues, and connect with verified veterinarians.
          </p>
          <button className="bg-primary text-white font-bold py-3 px-8 rounded-full w-full hover:bg-primary/90 transition-colors">
            {loading ? 'Setting up...' : 'Continue as Farmer'}
          </button>
        </div>

        {/* Veterinarian Card */}
        <div 
          onClick={() => !loading && selectRole('veterinarian')}
          className="bg-white border-2 border-transparent hover:border-blue-600 cursor-pointer rounded-2xl p-8 flex flex-col items-center text-center shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-blue-500"></div>
          <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-5xl text-blue-600">stethoscope</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">🩺 Veterinarian</h2>
          <p className="text-gray-600 mb-8 flex-grow">
            Help farmers, respond to disease reports, and manage livestock health cases in your area.
          </p>
          <button className="bg-blue-600 text-white font-bold py-3 px-8 rounded-full w-full hover:bg-blue-700 transition-colors">
            {loading ? 'Setting up...' : 'Continue as Veterinarian'}
          </button>
        </div>

      </div>
    </div>
  );
};
