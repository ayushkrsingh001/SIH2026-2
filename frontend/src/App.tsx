import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { SymptomChecker } from './pages/SymptomChecker';
import { DiseaseResult } from './pages/DiseaseResult';
import { ReportForm } from './pages/ReportForm';
import { VetLocator } from './pages/VetLocator';
import { VaccinationList } from './pages/VaccinationList';
import { MyProfile } from './pages/MyProfile';
import { AnimalProfile } from './pages/AnimalProfile';
import { RecordVaccination } from './pages/RecordVaccination';
import { VerifyCertificate } from './pages/VerifyCertificate';
import { AnimalPassport } from './pages/AnimalPassport';

import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { RoleSelection } from './pages/RoleSelection';
import { CaseDetail } from './pages/CaseDetail';
import { LegalPage } from './pages/LegalPage';

const DashboardLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-surface flex flex-col font-sans">
    <Header />
    <main className="flex-grow w-full px-4 md:px-10 lg:px-16 py-8">
      {children}
    </main>
    <Footer />
  </div>
);

import { VetPortal } from './pages/VetPortal';
import { AdminDashboard } from './pages/AdminDashboard';
import { VetInventory } from './pages/VetInventory';
import { FarmerNetwork } from './pages/FarmerNetwork';
import { Epidemiology } from './pages/Epidemiology';
import { VetNetwork } from './pages/VetNetwork';

const ProtectedRoute = ({ children, allowedRoles, requireRole = true }: { children: React.ReactNode, allowedRoles?: string[], requireRole?: boolean }) => {
  const { user, role, loading } = useAuth();
  
  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  
  if (requireRole && !role) {
     return <Navigate to="/role-selection" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) return <Navigate to="/unauthorized" replace />;
  
  return <DashboardLayout>{children}</DashboardLayout>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route path="/role-selection" element={
          <ProtectedRoute requireRole={false}>
            <RoleSelection />
          </ProtectedRoute>
        } />

        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['farmer']}>
            <FarmerDashboard />
          </ProtectedRoute>
        } />

        <Route path="/case/:id" element={
          <ProtectedRoute allowedRoles={['farmer', 'vet', 'veterinarian']}>
            <CaseDetail />
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute allowedRoles={['farmer', 'vet', 'veterinarian']}>
            <MyProfile />
          </ProtectedRoute>
        } />
        
        <Route path="/symptoms" element={
          <ProtectedRoute allowedRoles={['farmer', 'vet', 'veterinarian']}>
            <SymptomChecker />
          </ProtectedRoute>
        } />
        
        <Route path="/symptoms/result" element={
          <ProtectedRoute allowedRoles={['farmer', 'vet', 'veterinarian']}>
            <DiseaseResult />
          </ProtectedRoute>
        } />
        
        <Route path="/report/new" element={
          <ProtectedRoute allowedRoles={['farmer']}>
            <ReportForm />
          </ProtectedRoute>
        } />

        <Route path="/vets" element={
          <ProtectedRoute allowedRoles={['farmer', 'vet', 'veterinarian']}>
            <VetLocator />
          </ProtectedRoute>
        } />
        
        <Route path="/vaccinations" element={
          <ProtectedRoute allowedRoles={['farmer']}>
            <VaccinationList />
          </ProtectedRoute>
        } />
        
        <Route path="/vet/vaccination/record" element={
          <ProtectedRoute allowedRoles={['vet', 'veterinarian']}>
            <RecordVaccination />
          </ProtectedRoute>
        } />

        <Route path="/login" element={<Login />} />
        <Route path="/role-selection" element={<RoleSelection />} />
        <Route path="/legal" element={<LegalPage />} />
        <Route path="/verify/vaccination/:certificateId" element={<VerifyCertificate />} />
        <Route path="/passport/:animalId" element={<AnimalPassport />} />
        
        <Route path="/vet/portal" element={
          <ProtectedRoute allowedRoles={['vet', 'veterinarian']}>
            <VetPortal />
          </ProtectedRoute>
        } />

        <Route path="/vet/inventory" element={
          <ProtectedRoute allowedRoles={['vet', 'veterinarian']}>
            <VetInventory />
          </ProtectedRoute>
        } />

        <Route path="/vets/network" element={
          <ProtectedRoute allowedRoles={['farmer']}>
            <VetNetwork />
          </ProtectedRoute>
        } />

        <Route path="/farmers/network" element={
          <ProtectedRoute allowedRoles={['vet', 'veterinarian']}>
            <FarmerNetwork />
          </ProtectedRoute>
        } />

        <Route path="/vet/epidemiology" element={
          <ProtectedRoute allowedRoles={['vet', 'veterinarian']}>
            <Epidemiology />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/animal/:id" element={
          <ProtectedRoute allowedRoles={['farmer', 'vet', 'veterinarian']}>
            <AnimalProfile />
          </ProtectedRoute>
        } />
        
        <Route path="/unauthorized" element={<div className="p-8">Unauthorized Access</div>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
