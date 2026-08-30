import React, { useRef } from 'react';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Card, CardContent } from './ui/Card';
import { Button } from './ui/Button';

interface VaccinationCertificateModalProps {
  vaccination: any;
  onClose: () => void;
}

export const VaccinationCertificateModal: React.FC<VaccinationCertificateModalProps> = ({ vaccination, onClose }) => {
  const certificateRef = useRef<HTMLDivElement>(null);

  const downloadPDF = async () => {
    if (!certificateRef.current) return;
    
    try {
      const canvas = await html2canvas(certificateRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Vaccination-Certificate-${vaccination.certificate_id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF", error);
      alert("Failed to generate PDF. Please try printing instead.");
    }
  };

  const printCertificate = () => {
    if (!certificateRef.current) return;
    
    const printContent = certificateRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = `
      <div style="padding: 20px; max-width: 800px; margin: 0 auto; font-family: sans-serif;">
        ${printContent}
      </div>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload(); // Reload to restore React app state
  };

  if (!vaccination) return null;

  const verificationUrl = `${window.location.origin}/verify/vaccination/${vaccination.certificate_id}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl my-auto">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute -top-10 right-0 text-white hover:text-gray-200 transition-colors bg-black/40 rounded-full w-8 h-8 flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        
        <div className="bg-white rounded-xl overflow-hidden shadow-2xl">
          
          {/* Certificate Content to Print/Download */}
          <div ref={certificateRef} className="p-8 md:p-12 bg-white text-gray-900 relative">
            
            {/* Background Watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
              <span className="material-symbols-outlined text-[300px]">verified</span>
            </div>

            {/* Header */}
            <div className="text-center mb-8 border-b-2 border-gray-100 pb-6 relative z-10">
              <h1 className="text-3xl font-black text-[#004c22] uppercase tracking-widest mb-1">Pashu Rakshak</h1>
              <h2 className="text-xl font-bold text-gray-700 uppercase tracking-wide">Digital Vaccination Record</h2>
              <p className="text-sm text-gray-500 mt-2">Livestock Health & Vaccination Certificate</p>
              
              <div className="mt-4 inline-flex items-center gap-2 bg-green-50 text-green-800 px-4 py-1.5 rounded-full border border-green-200 shadow-sm">
                <span className="material-symbols-outlined text-green-600 text-sm">verified</span>
                <span className="font-bold text-sm tracking-wide">VACCINATION COMPLETED</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
              
              {/* Left Column */}
              <div className="flex flex-col gap-6">
                
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2 border-b border-gray-100 pb-1">Animal Details</h3>
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    <div className="text-gray-500">Name:</div>
                    <div className="font-bold text-gray-900">{vaccination.animal?.tag_name}</div>
                    
                    <div className="text-gray-500">Animal ID:</div>
                    <div className="font-bold text-gray-900">{vaccination.animal?.id?.substring(0, 8).toUpperCase() || 'N/A'}</div>
                    
                    <div className="text-gray-500">Species:</div>
                    <div className="font-bold text-gray-900">{vaccination.animal?.species}</div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2 border-b border-gray-100 pb-1">Vaccination Details</h3>
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    <div className="text-gray-500">Disease:</div>
                    <div className="font-bold text-gray-900">{vaccination.disease}</div>
                    
                    <div className="text-gray-500">Vaccine:</div>
                    <div className="font-bold text-gray-900">{vaccination.vaccine_name}</div>
                    
                    <div className="text-gray-500">Date:</div>
                    <div className="font-bold text-gray-900">{new Date(vaccination.vaccination_date).toLocaleDateString()}</div>
                    
                    <div className="text-gray-500">Status:</div>
                    <div className="font-bold text-green-600">{vaccination.status}</div>

                    {vaccination.next_due_date && (
                      <>
                        <div className="text-gray-500">Next Due:</div>
                        <div className="font-bold text-orange-600">{new Date(vaccination.next_due_date).toLocaleDateString()}</div>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2 border-b border-gray-100 pb-1">Veterinary Officer</h3>
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    <div className="text-gray-500">Name:</div>
                    <div className="font-bold text-gray-900">Dr. {vaccination.vet_name}</div>
                    
                    <div className="text-gray-500">Clinic:</div>
                    <div className="font-bold text-gray-900">{vaccination.clinic_name}</div>
                    
                    <div className="text-gray-500">Location:</div>
                    <div className="font-bold text-gray-900">{vaccination.location}</div>
                  </div>
                </div>

              </div>

              {/* Right Column (QR & Certificate Info) */}
              <div className="flex flex-col items-center justify-center bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 mb-4">
                   <QRCode value={verificationUrl} size={150} level="H" />
                </div>
                <p className="text-xs text-gray-500 font-bold mb-4 text-center">Scan to verify this digital record</p>
                
                <div className="w-full text-center">
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Certificate ID</p>
                  <p className="text-lg font-black text-gray-900 tracking-wider font-mono">{vaccination.certificate_id}</p>
                </div>
                
                <div className="w-full text-center mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Issued On</p>
                  <p className="text-sm font-bold text-gray-900">{new Date(vaccination.created_at).toLocaleDateString()}</p>
                </div>
              </div>

            </div>

            <div className="mt-8 pt-4 border-t-2 border-gray-100 text-center relative z-10">
              <p className="text-xs text-gray-400">
                This is a computer-generated digital record. It does not require a physical signature.
                <br />Generated through Pashu Rakshak Livestock Health Platform.
              </p>
            </div>
          </div>
          
          {/* Action Buttons (Not printed) */}
          <div className="bg-gray-50 p-4 flex gap-4 border-t border-gray-200">
            <Button 
              variant="outline" 
              className="flex-1 flex items-center justify-center gap-2 font-bold py-6 border-gray-300"
              onClick={printCertificate}
            >
              <span className="material-symbols-outlined">print</span> Print
            </Button>
            <Button 
              className="flex-1 flex items-center justify-center gap-2 font-bold py-6 bg-[#004c22] hover:bg-[#003818] text-white"
              onClick={downloadPDF}
            >
              <span className="material-symbols-outlined">download</span> Download PDF
            </Button>
          </div>
          
        </div>
      </div>
    </div>
  );
};
