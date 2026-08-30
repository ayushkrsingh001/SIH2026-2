import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useTranslation } from 'react-i18next';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'farmer' | 'veterinarian'>('farmer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();
  const { t, i18n } = useTranslation();
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);

  useEffect(() => {
    if (user && role) {
      if (role === 'farmer') navigate('/dashboard');
      else if (role === 'veterinarian' || role === 'vet') navigate('/vet/portal');
      else if (role === 'admin') navigate('/admin/dashboard');
    }
  }, [user, role, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f4f7f6] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#004c22] border-t-transparent rounded-full animate-spin"></div>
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
    <div className="h-screen w-full bg-white font-sans text-gray-900 selection:bg-green-200 flex flex-col overflow-hidden">
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row w-full overflow-y-auto lg:overflow-hidden relative pb-[72px] lg:pb-0">
        


        {/* Left Side: Background & Features */}
        <div className="relative w-full lg:w-[55%] min-h-[500px] lg:h-full bg-gray-900 flex flex-col justify-between p-8 md:p-12 z-0">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img src="/login-bg.jpg" alt="Farmer Background" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          </div>

          {/* Top Branding (Logo) */}
          <div className="relative z-20 flex flex-col mt-4">
            <Link to="/" className="inline-block w-max">
              <img src="/main_logo_transparent.png" alt="Pashu Rakshak" className="h-16 md:h-[88px] w-auto object-contain" />
            </Link>
          </div>
            
          {/* Bottom Text (Moved off face) */}
          <div className="relative z-20 max-w-md mb-8">
            <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-4 drop-shadow-lg">
              Healthy Animals.<br />Secure Livelihoods.
            </h1>
            <p className="text-emerald-50 text-lg md:text-xl leading-relaxed drop-shadow-md font-medium opacity-90 max-w-sm">
              Early disease detection, nearest veterinary care, and real-time alerts for a healthier tomorrow.
            </p>
          </div>

        </div>

        {/* Right Side: Login Card Container */}
        <div className="w-full lg:w-[45%] bg-white flex flex-col relative z-20 overflow-y-auto">
          
          {/* Top Right Nav */}
          <div className="w-full flex justify-end p-3 md:px-8 md:py-2 items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setLanguageMenuOpen(!languageMenuOpen)}
                className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-lg shadow-sm border border-gray-200 font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <span className="material-symbols-outlined text-gray-500 text-[20px]">language</span>
                <span className="text-sm">{i18n.language === 'hi' ? 'Hindi' : i18n.language === 'mr' ? 'Marathi' : 'English'}</span>
                <span className="material-symbols-outlined text-gray-400 text-[18px]">expand_more</span>
              </button>
              {languageMenuOpen && (
                <div className="absolute top-full mt-2 right-0 w-32 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-50">
                  <button onClick={() => { i18n.changeLanguage('en'); setLanguageMenuOpen(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 ${i18n.language === 'en' ? 'font-bold text-[#004c22]' : 'text-gray-700'}`}>English</button>
                  <button onClick={() => { i18n.changeLanguage('hi'); setLanguageMenuOpen(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 ${i18n.language === 'hi' ? 'font-bold text-[#004c22]' : 'text-gray-700'}`}>Hindi</button>
                  <button onClick={() => { i18n.changeLanguage('mr'); setLanguageMenuOpen(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 ${i18n.language === 'mr' ? 'font-bold text-[#004c22]' : 'text-gray-700'}`}>Marathi</button>
                </div>
              )}
            </div>
            
            <button className="hidden sm:flex items-center gap-2 bg-white px-4 py-2.5 rounded-lg shadow-sm border border-gray-200 font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
              <span className="material-symbols-outlined text-gray-500 text-[20px]">help_outline</span>
              <span className="text-sm">Need Help?</span>
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center items-center p-3 md:px-12 w-full">
            <div className="w-full max-w-[440px]">
            
            <div className="text-center mb-3">
              <h2 className="text-2xl md:text-2xl font-black text-gray-900 mb-1">
                {isSignUp ? 'Create Account' : 'Welcome Back!'}
              </h2>
              <p className="text-gray-500 text-xs font-medium">
                {isSignUp ? 'Join Pashu Rakshak today' : 'Login to access your Pashu Rakshak dashboard'}
              </p>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-3">
              {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-bold text-center border border-red-100">
                  {error}
                </div>
              )}
              
              {/* Role Selection */}
              <div>
                <label className="block text-sm font-bold text-gray-700 text-center mb-3">
                  {isSignUp ? 'Register as' : 'Login as'}
                </label>
                
                <div className="grid grid-cols-2 gap-4">
                  <div 
                    onClick={() => setSelectedRole('farmer')}
                    className={`cursor-pointer relative border rounded-2xl p-2 md:p-3 flex flex-col items-center justify-center gap-1 transition-all duration-300 shadow-sm ${
                      selectedRole === 'farmer' 
                        ? 'border-[#004c22] bg-emerald-50/30 ring-2 ring-[#004c22]' 
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {selectedRole === 'farmer' && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-[#004c22] text-white rounded-full flex items-center justify-center shadow-md">
                        <span className="material-symbols-outlined text-[10px] font-bold">check</span>
                      </div>
                    )}
                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-full overflow-hidden border-2 border-emerald-100 shadow-sm bg-white">
                      <img src="/farmer_icon.jpg" alt="Farmer" className="w-full h-full object-cover mix-blend-multiply" />
                    </div>
                    <span className={`text-xs md:text-sm font-black tracking-wide ${selectedRole === 'farmer' ? 'text-[#004c22]' : 'text-gray-600'}`}>
                      {t('farmer_role')}
                    </span>
                  </div>
                  
                  <div 
                    onClick={() => setSelectedRole('veterinarian')}
                    className={`cursor-pointer relative border rounded-2xl p-2 md:p-3 flex flex-col items-center justify-center gap-1 transition-all duration-300 shadow-sm ${
                      selectedRole === 'veterinarian' 
                        ? 'border-[#004c22] bg-emerald-50/30 ring-2 ring-[#004c22]' 
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {selectedRole === 'veterinarian' && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-[#004c22] text-white rounded-full flex items-center justify-center shadow-md">
                        <span className="material-symbols-outlined text-[10px] font-bold">check</span>
                      </div>
                    )}
                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-full overflow-hidden border-2 border-emerald-100 shadow-sm bg-white">
                      <img src="/vet_icon.jpg" alt="Veterinarian" className="w-full h-full object-cover mix-blend-multiply" />
                    </div>
                    <span className={`text-sm md:text-base font-black tracking-wide ${selectedRole === 'veterinarian' ? 'text-[#004c22]' : 'text-gray-600'}`}>
                      {t('vet_role')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="relative mt-2 mb-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200"></span>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-gray-400 font-semibold tracking-wide">or continue with</span>
                </div>
              </div>

              {/* Google Login */}
              <Button type="button" variant="outline" size="lg" className="w-full h-10 flex gap-3 items-center justify-center text-gray-700 border-gray-200 hover:bg-gray-50 rounded-xl font-bold shadow-sm" onClick={handleGoogleLogin}>
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                Continue with Google
              </Button>

              {/* Divider */}
              <div className="relative mt-1 mb-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200"></span>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-gray-400 font-semibold tracking-wide">or {isSignUp ? 'register' : 'login'} with email</span>
                </div>
              </div>

              {/* Email & Password */}
              <div className="flex flex-col gap-2">
                <div>
                  <label className="block text-xs font-bold mb-1 text-gray-700">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <span className="material-symbols-outlined text-gray-400 text-[18px]">mail</span>
                    </div>
                    <Input 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="Enter your email"
                      className="pl-10 h-10 text-sm rounded-xl bg-[#fcfdfc] border-gray-200 focus:bg-white focus:ring-[#004c22] focus:border-[#004c22]"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-bold mb-1 text-gray-700">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <span className="material-symbols-outlined text-gray-400 text-[18px]">lock</span>
                    </div>
                    <Input 
                      type="password" 
                      value={password} 
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Enter your password"
                      minLength={6}
                      className="pl-10 h-10 text-sm rounded-xl bg-[#fcfdfc] border-gray-200 focus:bg-white focus:ring-[#004c22] focus:border-[#004c22]"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center cursor-pointer">
                      <span className="material-symbols-outlined text-gray-400 text-[18px] hover:text-gray-600">visibility</span>
                    </div>
                  </div>
                  {!isSignUp && (
                    <div className="flex justify-end mt-1">
                      <a href="#" className="text-[11px] font-bold text-[#004c22] hover:underline">Forgot Password?</a>
                    </div>
                  )}
                </div>
              </div>
              
              <Button type="submit" size="lg" className="w-full h-10 mt-1 bg-[#004c22] hover:bg-emerald-800 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/20" disabled={loading}>
                {loading ? (isSignUp ? 'Creating Account...' : 'Signing in...') : (isSignUp ? 'Create Account' : 'Login')}
              </Button>
              
              <div className="text-center mt-1 text-sm text-gray-600">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"} {' '}
                <button 
                  type="button" 
                  onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                  className="text-[#004c22] font-bold hover:underline"
                >
                  {isSignUp ? 'Login' : 'Create Account'}
                </button>
              </div>
            </form>
            
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default Login;
