import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Chat } from '../components/Chat';
import { useTranslation } from 'react-i18next';

export const CaseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { t } = useTranslation();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      if (!id || !user) return;
      const { data, error } = await supabase
        .from('disease_reports')
        .select(`
          *,
          farmer:profiles!disease_reports_farmer_id_fkey(full_name, mobile, village, district, state),
          assigned_vet:profiles!disease_reports_assigned_vet_id_fkey(full_name, clinic_name),
          animal:animals(tag_name, species, age_months, breed)
        `)
        .eq('id', id)
        .single();

      if (error) {
        console.error(error);
        alert('Case not found or unauthorized');
        navigate(role === 'farmer' ? '/dashboard' : '/vet/portal');
        return;
      }

      setReport(data);
      setLoading(false);
    };

    fetchReport();
  }, [id, user, role, navigate]);

  const resolveCase = async () => {
    if (!report || !isVet) return;
    try {
      await supabase.from('disease_reports').update({ status: 'resolved' }).eq('id', report.id);
      setReport({ ...report, status: 'resolved' });
      
      // Notify Farmer
      await supabase.from('notifications').insert([{
        recipient_id: report.farmer_id,
        sender_id: user?.id,
        type: 'case_resolved',
        title: '✅ Case Resolved',
        message: `Dr. ${user?.user_metadata?.full_name || 'Your Vet'} has marked your case as resolved.`,
        reference_type: 'disease_report',
        reference_id: report.id
      }]);
      alert('Case marked as resolved.');
    } catch (e) {
      console.error(e);
      alert('Failed to resolve case');
    }
  };

  const contactFarmer = async () => {
    if (!report || !user) return;
    try {
      // Accept the case first
      await supabase
        .from('disease_reports')
        .update({ status: 'in_progress', assigned_vet_id: user.id })
        .eq('id', report.id);
      
      // Notify farmer
      await supabase.from('notifications').insert([{
        recipient_id: report.farmer_id,
        sender_id: user.id,
        type: 'case_accepted',
        title: '🩺 Veterinarian Responding',
        message: `Dr. ${user.user_metadata?.full_name || 'A veterinarian'} has accepted your case and wants to discuss your animal health report.`,
        reference_type: 'disease_report',
        reference_id: report.id
      }]);

      setReport({ ...report, status: 'in_progress', assigned_vet_id: user.id });
    } catch (e) {
      console.error(e);
      alert('Error contacting farmer');
    }
  };

  if (loading) return <div className="p-12 text-center text-gray-500">{t('loading_case')}</div>;
  if (!report) return null;

  const isVet = role === 'veterinarian' || role === 'vet';
  const isOpen = report.status === 'open';
  const isActive = report.status === 'in_progress';
  const isResolved = report.status === 'resolved';
  const isMine = report.assigned_vet_id === user?.id;

  const getStatusBadge = (status: string) => {
    const map: Record<string, {color: string, label: string, icon: string}> = {
      open: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: `🟠 ${t('awaiting_vet_label')}`, icon: 'hourglass_empty' },
      viewed: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: `🔵 ${t('viewed_label')}`, icon: 'visibility' },
      contacted: { color: 'bg-purple-100 text-purple-800 border-purple-200', label: `🟣 ${t('contacted_label')}`, icon: 'call' },
      in_progress: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: `🔵 ${t('in_progress_label')}`, icon: 'pending' },
      resolved: { color: 'bg-green-100 text-green-800 border-green-200', label: `✅ ${t('resolved_label')}`, icon: 'check_circle' },
      closed: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: t('closed_label'), icon: 'lock' },
    };
    const s = map[status] || map['open'];
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${s.color} flex items-center gap-1 w-fit`}>
        <span className="material-symbols-outlined text-[14px]">{s.icon}</span>
        {s.label}
      </span>
    );
  };

  return (
    <div className="w-full flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <button 
            onClick={() => window.location.href = role === 'veterinarian' || role === 'vet' ? '/vet/portal' : '/dashboard'} 
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-4 font-bold"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            {t('back_to_dashboard')}
          </button>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h2 className="text-3xl font-black text-gray-900">{report.title}</h2>
            {getStatusBadge(report.status)}
          </div>
          {report.disease_name && (
            <p className="text-gray-600 font-medium flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-[16px] text-red-500">coronavirus</span>
              {t('suspected')}: <strong>{report.disease_name}</strong>
              <span className="text-xs text-gray-400">({t('farmer_reported')})</span>
            </p>
          )}
          <p className="text-gray-500 flex items-center gap-2 text-sm font-medium">
            <span className="material-symbols-outlined text-[16px]">calendar_today</span>
            {t('reported_on')} {new Date(report.created_at).toLocaleString()}
          </p>
        </div>
        
        <div className="flex flex-col gap-2">
          {/* Contact Farmer CTA — most important action */}
          {isVet && isOpen && (
            <Button onClick={contactFarmer} className="bg-[#004c22] hover:bg-[#003818] text-white font-bold px-6 shadow-lg flex items-center gap-2 text-base py-3">
              <span className="material-symbols-outlined text-[22px]">call</span>
              {t('contact_farmer')}
            </Button>
          )}
          {isVet && isActive && isMine && (
            <Button onClick={resolveCase} className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 shadow-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              {t('mark_resolved')}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="shadow-sm">
            <CardHeader className="bg-gray-50 border-b border-gray-100">
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="material-symbols-outlined text-gray-400">description</span>
                {t('clinical_description')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="mb-6">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t('severity')}</h4>
                <Badge variant={report.severity === 'emergency' || report.severity === 'high' ? 'destructive' : 'secondary'} className="uppercase">
                  {report.severity}
                </Badge>
              </div>
              
              <div className="mb-6">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t('symptoms_description')}</h4>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{report.description}</p>
              </div>

              {report.image_url && (
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t('attached_image')}</h4>
                  <img src={report.image_url} alt="Report attachment" className="rounded-xl border border-gray-200 max-h-64 object-cover" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chat Interface */}
          {isActive || isResolved ? (
            <Chat reportId={report.id} farmerId={report.farmer_id} vetId={report.assigned_vet_id!} />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-6 rounded-xl flex items-center gap-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-yellow-600 text-2xl">hourglass_empty</span>
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">{t('awaiting_vet')}</h4>
                  <p className="text-sm opacity-90">{t('chat_unlock_msg')}</p>
                </div>
              </div>
              
              {!isVet && (
                <div className="bg-white border-2 border-dashed border-[#004c22]/20 p-6 rounded-xl flex flex-col items-center text-center gap-4">
                  <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-[#004c22]">
                    <span className="material-symbols-outlined text-2xl">medical_services</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">{t('need_help')}</h4>
                    <p className="text-sm text-gray-500 max-w-md">{t('find_vet_msg')}</p>
                  </div>
                  <Button onClick={() => window.location.href = '/vets/network'} className="bg-[#004c22] hover:bg-[#003818] text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">search</span>
                    {t('find_veterinarian')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Col: Info Panels */}
        <div className="flex flex-col gap-6">
          <Card className="shadow-sm">
            <CardHeader className="bg-gray-50 border-b border-gray-100">
              <CardTitle className="text-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400">pets</span>
                {t('animal_details')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 flex flex-col gap-4">
              <div>
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('tag_name_label')}</span>
                <span className="font-medium text-gray-900">{report.animal?.tag_name || 'N/A'}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('species')}</span>
                  <span className="font-medium text-gray-900 capitalize">{report.animal?.species || 'N/A'}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('breed')}</span>
                  <span className="font-medium text-gray-900">{report.animal?.breed || 'N/A'}</span>
                </div>
              </div>
              <div>
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('age_label')}</span>
                <span className="font-medium text-gray-900">{report.animal?.age_months ? `${Math.round(report.animal.age_months / 12)} ${t('years')}` : 'N/A'}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="bg-gray-50 border-b border-gray-100">
              <CardTitle className="text-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400">person</span>
                {t('farmer_details')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 flex flex-col gap-4">
              <div>
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('name')}</span>
                <span className="font-medium text-gray-900">{report.farmer?.full_name || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('contact')}</span>
                <span className="font-medium text-gray-900">{report.farmer?.mobile || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('location')}</span>
                <span className="font-medium text-gray-900">
                  {[report.farmer?.village, report.farmer?.district, report.farmer?.state].filter(Boolean).join(', ') || t('location_not_provided')}
                </span>
              </div>
            </CardContent>
          </Card>

          {report.assigned_vet && (
            <Card className="shadow-sm border-primary/20 bg-primary/5">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm border border-primary/20">
                  <span className="material-symbols-outlined text-primary text-2xl">medical_services</span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-primary uppercase tracking-wider mb-1">{t('assigned_vet')}</span>
                  <span className="font-bold text-gray-900 block">{report.assigned_vet.full_name}</span>
                  <span className="text-xs text-gray-600">{report.assigned_vet.clinic_name}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
