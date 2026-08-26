import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'farmer' | 'veterinarian'>('farmer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();

  useEffect(() => {
    if (user && role) {
      if (role === 'farmer') navigate('/dashboard');
      else if (role === 'veterinarian' || role === 'vet') navigate('/vet/portal');
      else if (role === 'admin') navigate('/admin/dashboard');
    }
  }, [user, role, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    // DEMO BYPASS (for SIH Demo)
    if (email === 'farmer@test.com' && password === 'pass123') {
      localStorage.setItem('demo_role', 'farmer');
      window.location.href = '/dashboard';
      return;
    }
    if (email === 'vet@test.com' && password === 'pass123') {
      localStorage.setItem('demo_role', 'vet');
      window.location.href = '/vet/portal';
      return;
    }
    if (email === 'admin@test.com' && password === 'pass123') {
      localStorage.setItem('demo_role', 'admin');
      window.location.href = '/admin/dashboard';
      return;
    }
    
    localStorage.setItem('pending_role', selectedRole);
    
    try {
      if (isSignUp) {
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        if (data.user && data.user.identities && data.user.identities.length === 0) {
           throw new Error("Email already registered. Please log in instead.");
        }
        // If email confirmation is required, Supabase doesn't log them in immediately.
        if (data.session === null) {
           alert("Account created successfully! Please check your email to verify your account.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    localStorage.setItem('pending_role', selectedRole);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <span className="material-symbols-outlined text-5xl text-primary">shield_person</span>
          </div>
          <CardTitle className="text-2xl text-primary">{isSignUp ? 'Create an Account' : 'Login to Pashu Rakshak'}</CardTitle>
          <p className="text-on-surface-variant text-sm mt-2">{isSignUp ? 'Sign up to get started.' : 'Enter your credentials to access your dashboard.'}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            {error && (
              <div className="bg-error-container text-on-error-container p-3 rounded-md text-sm font-bold text-center mb-2">
                {error}
              </div>
            )}
            
            <div className="mb-2">
              <label className="block text-sm font-bold mb-2 text-gray-700 text-center">
                {isSignUp ? 'Select your role to register:' : 'Select your role before signing in:'}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div 
                  onClick={() => setSelectedRole('farmer')}
                  className={`cursor-pointer border-2 rounded-xl p-3 flex flex-col items-center justify-center gap-1 transition-all ${
                    selectedRole === 'farmer' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-500 hover:border-primary/50'
                  }`}
                >
                  <span className="text-3xl">👨‍🌾</span>
                  <span className="font-bold text-sm">Farmer</span>
                </div>
                <div 
                  onClick={() => setSelectedRole('veterinarian')}
                  className={`cursor-pointer border-2 rounded-xl p-3 flex flex-col items-center justify-center gap-1 transition-all ${
                    selectedRole === 'veterinarian' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-blue-300'
                  }`}
                >
                  <span className="text-3xl">🩺</span>
                  <span className="font-bold text-sm">Veterinarian</span>
                </div>
              </div>
            </div>
            
            <Button type="button" variant="outline" size="lg" className="w-full mb-2 flex gap-3 items-center justify-center text-gray-700 border-gray-300 hover:bg-gray-50" onClick={handleGoogleLogin}>
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
              {isSignUp ? 'Sign up with Google' : 'Sign in with Google'}
            </Button>
            
            <div className="relative mb-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-outline-variant"></span>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-surface px-4 text-on-surface-variant font-bold">Or continue with email</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">Email</label>
              <Input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">Password</label>
              <Input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                minLength={6}
              />
            </div>
            <Button type="submit" size="lg" className="w-full mt-4" disabled={loading}>
              {loading ? (isSignUp ? 'Creating Account...' : 'Signing in...') : (isSignUp ? 'Create Account' : 'Sign In')}
            </Button>
            
            <div className="text-center mt-2 text-sm text-gray-600">
              {isSignUp ? "Already have an account? " : "Don't have an account? "}
              <button 
                type="button" 
                onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                className="text-primary font-bold hover:underline"
              >
                {isSignUp ? 'Log in' : 'Create one'}
              </button>
            </div>
          </form>
          
          <div className="mt-8 pt-6 border-t border-outline-variant text-sm text-on-surface-variant text-center">
            <p><strong>Demo Accounts (Login Only):</strong></p>
            <p className="mt-2">Farmer: farmer@test.com / pass123</p>
            <p>Vet: vet@test.com / pass123</p>
            <p>Admin: admin@test.com / pass123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
