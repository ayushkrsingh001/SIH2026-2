import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export const VerifyCertificate = () => {
  const { certificateId } = useParams<{ certificateId: string }>();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCertificate = async () => {
      if (!certificateId) return;
      
      try {
        const { data, error } = await supabase
          .from('vaccinations')
          .select(`
            *,
            animal:animals(tag_name, species)
          `)
          .eq('certificate_id', certificateId)
          .single();

        if (error) {
          throw error;
        }

        if (data) {
          setRecord(data);
        } else {
          setError("Certificate not found.");
        }
      } catch (err) {
        console.error(err);
        setError("Certificate could not be verified. Please check the Certificate ID.");
      } finally {
        setLoading(false);
      }
    };

    fetchCertificate();
  }, [certificateId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-gray-500">
          <span className="material-symbols-outlined animate-spin text-4xl text-[#004c22]">sync</span>
          <p className="font-bold">Verifying Digital Record...</p>
        </div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center border-t-4 border-red-500">
          <span className="material-symbols-outlined text-red-500 text-6xl mb-4">error</span>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Verification Failed</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link to="/" className="text-[#004c22] font-bold hover:underline">Return to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-gray-100">
        
        {/* Header */}
        <div className="bg-[#004c22] p-6 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-10 transform translate-x-4 -translate-y-4">
             <span className="material-symbols-outlined text-[120px]">verified</span>
          </div>
          <h1 className="text-2xl font-black tracking-widest uppercase mb-1">Pashu Rakshak</h1>
          <p className="text-green-100 font-medium text-sm tracking-wide uppercase">Certificate Verification</p>
        </div>

        {/* Verification Status */}
        <div className="p-6 text-center border-b border-gray-100 bg-green-50/50">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-3 shadow-sm border border-green-200">
            <span className="material-symbols-outlined text-green-600 text-4xl">verified</span>
          </div>
          <h2 className="text-xl font-black text-green-700 uppercase tracking-wide">Valid Digital Record</h2>
          <p className="text-sm text-gray-500 mt-1 font-mono tracking-wider">{record.certificate_id}</p>
        </div>

        {/* Details */}
        <div className="p-6">
          <div className="flex flex-col gap-4">
            
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Animal</span>
              <span className="font-bold text-gray-900">{record.animal?.tag_name} ({record.animal?.species})</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Vaccination</span>
              <span className="font-bold text-gray-900 text-right">{record.vaccine_name} <br/><span className="text-xs text-gray-500">({record.disease})</span></span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Date</span>
              <span className="font-bold text-gray-900">{new Date(record.vaccination_date).toLocaleDateString()}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Veterinarian</span>
              <span className="font-bold text-gray-900">Dr. {record.vet_name}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Status</span>
              <span className="font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs tracking-wider">{record.status}</span>
            </div>
            
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Issued</span>
              <span className="font-bold text-gray-900">{new Date(record.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 text-center border-t border-gray-200">
          <p className="text-xs text-gray-400">
            This record was securely generated through Pashu Rakshak. <br/>
            Sensitive data is hidden for privacy.
          </p>
        </div>

      </div>
    </div>
  );
};
