import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

import { useAuth } from '../hooks/useAuth';

export const DiseaseResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { role } = useAuth();
  const { prediction } = location.state || {};
  
  const dashboardLink = role === 'veterinarian' || role === 'vet' ? '/vet/portal' : '/dashboard';

  if (!prediction) {
    return (
      <div className="text-center p-12">
        <h2 className="text-2xl font-bold text-error mb-4">No prediction data found.</h2>
        <Button onClick={() => navigate('/symptoms')}>Go Back</Button>
      </div>
    );
  }

  const { confidence, disease } = prediction;
  const isUrgent = disease.urgency === 'high' || disease.urgency === 'critical';

  return (
    <div className="w-full flex flex-col gap-8 relative">
      <Link 
        to={dashboardLink}
        className="flex items-center gap-1 text-gray-500 hover:text-primary font-bold transition-colors w-fit mb-2"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        Back to Dashboard
      </Link>
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="material-symbols-outlined text-secondary">auto_awesome</span>
          <span className="text-sm font-bold text-secondary uppercase tracking-widest">AI Analysis Result</span>
        </div>
        <h2 className="text-3xl font-bold text-on-surface mb-2">Diagnosis Complete</h2>
        <p className="text-on-surface-variant">Based on the symptoms provided, here is the most likely condition.</p>
      </div>
      
      <Card className={isUrgent ? 'border-error-container bg-error-container/10' : ''}>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-2xl">{disease.name}</CardTitle>
          <Badge variant={isUrgent ? 'destructive' : 'secondary'} className="text-sm px-3 py-1">
            {disease.urgency.toUpperCase()} URGENCY
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <span className="text-sm font-bold text-on-surface-variant uppercase">Confidence Score</span>
            <div className="flex items-center gap-4 mt-1">
              <div className="w-full bg-surface-dim rounded-full h-2.5">
                <div className="bg-primary h-2.5 rounded-full" style={{ width: `${confidence}%` }}></div>
              </div>
              <span className="font-bold">{Math.round(confidence)}%</span>
            </div>
          </div>
          
          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-on-surface mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant">info</span>
                Description
              </h4>
              <p className="text-on-surface-variant leading-relaxed">
                {disease.description.en || disease.description}
              </p>
            </div>
            
            <div className="bg-surface p-4 rounded-lg border border-outline-variant">
              <h4 className="font-bold text-primary mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined">medical_services</span>
                Recommended First Aid
              </h4>
              <p className="text-on-surface-variant leading-relaxed">
                {disease.first_aid.en || disease.first_aid}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-4 mt-4">
        {isUrgent && (
          <Link to="/report/new" state={{ diseaseId: disease.id, diseaseName: disease.name }} className="flex-1">
            <Button size="lg" className="w-full bg-error text-on-error hover:bg-error/90 flex gap-2">
              <span className="material-symbols-outlined">warning</span>
              Report Outbreak Immediately
            </Button>
          </Link>
        )}
        <Link to="/vets" className="flex-1">
          <Button size="lg" variant={isUrgent ? 'secondary' : 'primary'} className="w-full flex gap-2">
            <span className="material-symbols-outlined">location_on</span>
            Find Nearest Vet
          </Button>
        </Link>
      </div>
    </div>
  );
};
