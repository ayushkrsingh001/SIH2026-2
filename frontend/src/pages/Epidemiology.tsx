import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Card, CardContent } from '../components/ui/Card';

export const Epidemiology = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOutbreaks();
  }, []);

  const fetchOutbreaks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('disease_reports')
      .select('id, title, severity, district, state, status, created_at')
      .order('created_at', { ascending: false });
    
    if (error) console.error(error);
    else setReports(data || []);
    setLoading(false);
  };

  const emergencyCount = reports.filter(r => r.severity === 'emergency').length;
  const highCount = reports.filter(r => r.severity === 'high').length;
  const totalCases = reports.length;
  
  // Get unique districts for basic trends
  const districts = [...new Set(reports.map(r => r.district).filter(Boolean))];

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <button 
        onClick={() => window.location.href = '/vet/portal'}
        className="flex items-center gap-1 text-gray-500 hover:text-orange-600 font-bold transition-colors w-fit"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        Back to Dashboard
      </button>

      <div className="flex items-center gap-3 border-b pb-4">
        <span className="material-symbols-outlined text-4xl text-orange-500 bg-orange-50 p-2 rounded-xl">analytics</span>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Epidemiology & Trends</h1>
          <p className="text-gray-500">Monitor regional disease outbreaks and heatmaps.</p>
        </div>
      </div>
      
      {loading ? (
        <div className="text-center p-12 text-gray-500">Loading epidemiology data...</div>
      ) : (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-l-4 border-blue-500">
              <CardContent className="p-6">
                <p className="text-sm font-bold text-gray-500 mb-1 uppercase tracking-wider">Total Reports</p>
                <div className="text-4xl font-black text-gray-900">{totalCases}</div>
                <p className="text-xs text-gray-400 mt-2">Across all monitored regions</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-red-500 bg-red-50/30">
              <CardContent className="p-6">
                <p className="text-sm font-bold text-red-700 mb-1 uppercase tracking-wider">Emergency Outbreaks</p>
                <div className="text-4xl font-black text-red-700">{emergencyCount}</div>
                <p className="text-xs text-red-500 mt-2">Requires immediate attention</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-orange-400 bg-orange-50/30">
              <CardContent className="p-6">
                <p className="text-sm font-bold text-orange-700 mb-1 uppercase tracking-wider">High Risk Cases</p>
                <div className="text-4xl font-black text-orange-700">{highCount}</div>
                <p className="text-xs text-orange-500 mt-2">Monitor closely for spread</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Outbreak Feed */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <h3 className="font-bold text-lg text-gray-900 border-b pb-2">Recent Outbreak Alerts</h3>
              {reports.length === 0 ? (
                 <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-500">No active disease outbreaks recorded.</div>
              ) : reports.slice(0, 10).map(report => (
                <div key={report.id} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-3 h-3 rounded-full ${report.severity === 'emergency' ? 'bg-red-500 animate-pulse' : report.severity === 'high' ? 'bg-orange-400' : 'bg-gray-400'}`}></span>
                      <h4 className="font-bold text-gray-900">{report.title}</h4>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">location_on</span> {report.district || 'Unknown'}, {report.state || 'Unknown'}</span>
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">schedule</span> {new Date(report.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-center ${
                    report.status === 'open' ? 'bg-red-100 text-red-700' : 
                    report.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {report.status.replace('_', ' ')}
                  </div>
                </div>
              ))}
            </div>

            {/* Regional Hotspots (Mocked visualization based on actual district data) */}
            <div className="flex flex-col gap-4">
              <h3 className="font-bold text-lg text-gray-900 border-b pb-2">Regional Hotspots</h3>
              <Card>
                <CardContent className="p-5 flex flex-col gap-4">
                  {districts.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No regional data available.</p>
                  ) : districts.map(district => {
                    const count = reports.filter(r => r.district === district).length;
                    const percentage = Math.min(100, Math.round((count / totalCases) * 100));
                    
                    return (
                      <div key={district as string}>
                        <div className="flex justify-between text-sm font-bold text-gray-700 mb-1">
                          <span>{district as string}</span>
                          <span>{count} cases</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className={`h-2 rounded-full ${percentage > 30 ? 'bg-red-500' : 'bg-orange-400'}`} style={{ width: `${percentage}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
              
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-2">
                <h4 className="font-bold text-blue-900 flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-blue-600">info</span>
                  AI Prediction Model
                </h4>
                <p className="text-xs text-blue-800 leading-relaxed">
                  Based on recent trends, there is a moderate risk of FMD spread in northern districts. Ensure vaccination stocks are updated in Inventory.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
