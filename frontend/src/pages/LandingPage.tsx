import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';

export const LandingPage = () => {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  useEffect(() => {
    if (user && role) {
      if (role === 'farmer') navigate('/dashboard');
      else if (role === 'vet' || role === 'veterinarian') navigate('/vet/portal');
      else if (role === 'admin') navigate('/admin/dashboard');
    }
  }, [user, role, navigate]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#004c22] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfdfc] font-sans text-gray-900 overflow-x-hidden selection:bg-green-200">
      
      {/* 11. NAVBAR */}
      <nav className="fixed top-0 w-full z-50 transition-all duration-300 bg-white shadow-sm py-3 border-b border-gray-100">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex justify-between items-center">
          <Link to="/" className="flex items-center -my-4">
               <img src="/main_logo_transparent.png" alt="Pashu Rakshak" className="h-16 md:h-20 w-auto object-contain" />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-8">
            <div className="flex gap-6 text-[13px] font-bold tracking-wider uppercase text-gray-700">
              <a href="#how-it-works" className="hover:text-emerald-600 transition-colors">How It Works</a>
              <Link to="/symptoms" className="hover:text-emerald-600 transition-colors">AI Health Check</Link>
              <Link to="/vets" className="hover:text-emerald-600 transition-colors">Find a Vet</Link>
              <Link to="/report/new" className="hover:text-emerald-600 transition-colors">Report Disease</Link>
            </div>
            
            <div className="flex items-center gap-4 border-l border-gray-300/60 pl-8">
              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg border border-gray-200">
                <button onClick={() => i18n.changeLanguage('en')} className={`px-2 py-0.5 text-xs font-bold rounded transition-colors ${i18n.language === 'en' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>EN</button>
                <button onClick={() => i18n.changeLanguage('hi')} className={`px-2 py-0.5 text-xs font-bold rounded transition-colors ${i18n.language === 'hi' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>हिंदी</button>
                <button onClick={() => i18n.changeLanguage('mr')} className={`px-2 py-0.5 text-xs font-bold rounded transition-colors ${i18n.language === 'mr' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>मराठी</button>
              </div>
              <Link to="/login" className="bg-[#004c22] text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-emerald-700 transition-all shadow-md hover:shadow-lg">
                Login
              </Link>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className={`lg:hidden p-2 rounded-lg shadow-sm transition-colors ${isScrolled ? 'text-gray-800 bg-white' : 'text-white bg-white/10 backdrop-blur-md border border-white/20'}`}>
            <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full bg-white border-t border-gray-100 shadow-xl p-6 flex flex-col gap-4 animate-in slide-in-from-top-2">
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="font-bold text-gray-800 py-2 border-b border-gray-50">How It Works</a>
            <Link to="/symptoms" className="font-bold text-gray-800 py-2 border-b border-gray-50">AI Health Check</Link>
            <Link to="/vets" className="font-bold text-gray-800 py-2 border-b border-gray-50">Find a Vet</Link>
            <Link to="/report/new" className="font-bold text-gray-800 py-2 border-b border-gray-50">Report Disease</Link>
            <div className="flex items-center gap-4 pt-4">
              <div className="flex bg-gray-100 p-1 rounded-lg w-full justify-between">
                <button onClick={() => i18n.changeLanguage('en')} className={`flex-1 py-1 text-sm font-bold rounded ${i18n.language === 'en' ? 'bg-white text-gray-900 shadow' : 'text-gray-500'}`}>EN</button>
                <button onClick={() => i18n.changeLanguage('hi')} className={`flex-1 py-1 text-sm font-bold rounded ${i18n.language === 'hi' ? 'bg-white text-gray-900 shadow' : 'text-gray-500'}`}>हिंदी</button>
                <button onClick={() => i18n.changeLanguage('mr')} className={`flex-1 py-1 text-sm font-bold rounded ${i18n.language === 'mr' ? 'bg-white text-gray-900 shadow' : 'text-gray-500'}`}>मराठी</button>
              </div>
            </div>
            <Link to="/login" className="bg-[#004c22] text-white text-center py-3 rounded-lg font-bold w-full mt-2">
              Login
            </Link>
          </div>
        )}
      </nav>

      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center pt-20 pb-16 overflow-hidden">
        {/* Background Visual */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10"></div>
          <img src="/new-landing.png" alt="Healthy Livestock" className="w-full h-full object-cover animate-in fade-in duration-1000 transform hover:scale-105 transition-transform duration-[20s] ease-out" />
        </div>

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-20 w-full grid lg:grid-cols-2 gap-12 items-center mt-10">
          <div className="flex flex-col gap-6 animate-in slide-in-from-left-8 duration-700">
            <div className="bg-white/20 backdrop-blur-md border border-white/30 text-white w-max px-4 py-1.5 rounded-full text-xs font-bold tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              DIGITAL ANIMAL-HEALTH PLATFORM
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.1] tracking-tight">
              Healthy Animals.<br/>
              <span className="text-emerald-400">Secure Livelihoods.</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-200 font-medium max-w-xl leading-snug">
              Early detection. Faster veterinary care. Stronger livestock protection.
            </p>
            
            <p className="text-base text-gray-300 max-w-lg leading-relaxed">
              Pashu Rakshak connects livestock farmers with AI-assisted health screening, nearby veterinary support, disease reporting and outbreak alerts — all from one platform.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <Link to="/symptoms" className="bg-emerald-500 hover:bg-emerald-400 text-[#003818] px-8 py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 transition-all shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-1">
                <span className="material-symbols-outlined">stethoscope</span>
                CHECK ANIMAL HEALTH
              </Link>
              <Link to="/vets" className="bg-white/10 hover:bg-white/20 backdrop-blur-md border-2 border-white/50 text-white px-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all hover:-translate-y-1">
                <span className="material-symbols-outlined">location_on</span>
                FIND A VET
              </Link>
            </div>
            
            <a href="#how-it-works" className="text-white/70 hover:text-white flex items-center gap-2 text-sm font-bold mt-4 transition-colors w-max group">
              How Pashu Rakshak works <span className="material-symbols-outlined text-base group-hover:translate-y-1 transition-transform">arrow_downward</span>
            </a>
          </div>

        </div>
        
        {/* Trust Strip */}
        <div className="absolute bottom-0 w-full bg-[#00220c]/80 backdrop-blur-md border-t border-white/10 py-3">
          <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-wrap justify-center md:justify-between items-center gap-4 text-emerald-200 text-xs sm:text-sm font-bold tracking-widest uppercase">
            <span>AI-Assisted</span>
            <span className="hidden sm:inline">•</span>
            <span>Multilingual</span>
            <span className="hidden sm:inline">•</span>
            <span>Vet Connected</span>
            <span className="hidden sm:inline">•</span>
            <span>Outbreak Aware</span>
          </div>
        </div>
      </section>

      {/* 2. THREE ACTION CARDS */}
      <section className="py-24 px-6 md:px-12 max-w-[1440px] mx-auto relative z-10 -mt-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black text-[#004c22] mb-4">One Platform. Three Critical Actions.</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-medium">Whatever the situation, Pashu Rakshak helps you take the right next step.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Action 1 */}
          <Link to="/symptoms" className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 hover:border-emerald-200 transition-all duration-300 hover:-translate-y-2 flex flex-col cursor-pointer overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full -z-10 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="inline-flex items-center gap-2 text-red-600 font-black tracking-wider uppercase text-sm mb-6">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
              Sick Animal?
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-4">Check Symptoms with AI</h3>
            <p className="text-gray-600 mb-8 flex-grow leading-relaxed">
              Identify possible diseases from symptoms and understand the urgency before contacting a veterinarian.
            </p>
            <div className="text-emerald-600 font-bold flex items-center gap-2 group-hover:gap-4 transition-all">
              Check Animal Health <span className="material-symbols-outlined">arrow_forward</span>
            </div>
          </Link>

          {/* Action 2 */}
          <Link to="/vets" className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 hover:border-blue-200 transition-all duration-300 hover:-translate-y-2 flex flex-col cursor-pointer overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="inline-flex items-center gap-2 text-blue-600 font-black tracking-wider uppercase text-sm mb-6">
              <span className="w-3 h-3 rounded-full bg-blue-500"></span>
              Need a Vet?
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-4">Find Veterinary Help</h3>
            <p className="text-gray-600 mb-8 flex-grow leading-relaxed">
              Locate nearby veterinary doctors, view contact details and get directions when your animal needs urgent help.
            </p>
            <div className="text-blue-600 font-bold flex items-center gap-2 group-hover:gap-4 transition-all">
              Find a Vet <span className="material-symbols-outlined">arrow_forward</span>
            </div>
          </Link>

          {/* Action 3 */}
          <Link to="/report/new" className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 hover:border-orange-200 transition-all duration-300 hover:-translate-y-2 flex flex-col cursor-pointer overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -z-10 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="inline-flex items-center gap-2 text-orange-600 font-black tracking-wider uppercase text-sm mb-6">
              <span className="w-3 h-3 rounded-full bg-orange-500"></span>
              Disease Around You?
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-4">Report & Track Outbreaks</h3>
            <p className="text-gray-600 mb-8 flex-grow leading-relaxed">
              Report suspected diseases and help create early warnings for nearby livestock communities to prevent spread.
            </p>
            <div className="text-orange-600 font-bold flex items-center gap-2 group-hover:gap-4 transition-all">
              Report Disease <span className="material-symbols-outlined">arrow_forward</span>
            </div>
          </Link>
        </div>
        
        <div className="text-center mt-12 bg-emerald-50 rounded-2xl py-6 px-4 border border-emerald-100">
          <p className="text-xl font-bold text-[#004c22]">
            One platform. Three actions. One goal — protect livestock & livelihoods.
          </p>
        </div>
      </section>

      {/* 3. THE PROBLEM SECTION */}
      <section className="py-24 bg-gray-50 border-y border-gray-200" id="how-it-works">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-16 text-center max-w-3xl mx-auto leading-tight">
            Every Delay Can Put More Animals at Risk.
          </h2>
          
          <div className="grid md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center">
              <div className="text-7xl font-black text-gray-200 mb-4">01</div>
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-red-500 mb-6 border border-gray-100">
                <span className="material-symbols-outlined text-3xl">schedule</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Late Disease Detection</h3>
              <p className="text-gray-600 leading-relaxed">Farmers may notice symptoms only after the condition becomes serious, reducing survival chances.</p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="text-7xl font-black text-gray-200 mb-4">02</div>
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-blue-500 mb-6 border border-gray-100">
                <span className="material-symbols-outlined text-3xl">search_off</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Finding the Right Veterinary Help</h3>
              <p className="text-gray-600 leading-relaxed">In rural areas, quickly finding and contacting a nearby available veterinarian can be highly difficult.</p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="text-7xl font-black text-gray-200 mb-4">03</div>
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-orange-500 mb-6 border border-gray-100">
                <span className="material-symbols-outlined text-3xl">hub</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Outbreaks Go Unnoticed</h3>
              <p className="text-gray-600 leading-relaxed">Individual cases remain disconnected, making it harder to identify and isolate disease clusters early.</p>
            </div>
          </div>
          
          <div className="mt-20 flex flex-col items-center justify-center">
            <div className="w-[2px] h-16 bg-gradient-to-b from-gray-300 to-[#004c22]"></div>
            <div className="bg-[#004c22] text-white px-8 py-4 rounded-full font-bold text-lg shadow-lg text-center mt-4">
              Pashu Rakshak turns these disconnected problems into one connected response.
            </div>
            <div className="w-[2px] h-16 bg-gradient-to-t from-gray-200 to-[#004c22]"></div>
          </div>
        </div>
      </section>

      {/* 4. SOLUTION SECTION */}
      <section className="py-24 max-w-[1000px] mx-auto px-6 relative">
        <h2 className="text-3xl md:text-5xl font-black text-[#004c22] mb-16 text-center leading-tight">
          From the First Symptom <br/>to Faster Action.
        </h2>

        <div className="flex flex-col gap-8 relative before:absolute before:inset-0 before:ml-[39px] md:before:mx-auto md:before:translate-x-0 before:h-full before:w-[2px] before:bg-gradient-to-b before:from-emerald-200 before:via-[#004c22] before:to-emerald-200">
          {[
            { num: '01', title: 'DETECT', icon: 'visibility', desc: 'Farmer enters symptoms or uses assisted screening.', align: 'left' },
            { num: '02', title: 'UNDERSTAND', icon: 'psychology', desc: 'AI provides possible disease indications and urgency.', align: 'right' },
            { num: '03', title: 'CONNECT', icon: 'handshake', desc: 'Find the nearest suitable veterinary help.', align: 'left' },
            { num: '04', title: 'REPORT', icon: 'campaign', desc: 'Submit suspected disease details, location and supporting info.', align: 'right' },
            { num: '05', title: 'ALERT', icon: 'notifications_active', desc: 'Potential clusters become visible to administrators and community.', align: 'left' },
            { num: '06', title: 'PREVENT', icon: 'shield', desc: 'Farmers receive prevention guidance, vaccination reminders.', align: 'right' }
          ].map((step, i) => (
            <div key={i} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
              <div className="w-20 h-20 bg-white rounded-full border-4 border-emerald-100 shadow-xl flex items-center justify-center shrink-0 z-10 md:absolute md:left-1/2 md:-translate-x-1/2 group-hover:border-emerald-400 group-hover:scale-110 transition-all duration-300">
                <span className="material-symbols-outlined text-3xl text-[#004c22]">{step.icon}</span>
              </div>
              <div className={`w-[calc(100%-6rem)] md:w-[calc(50%-4rem)] p-6 bg-white rounded-2xl shadow-sm border border-gray-100 group-hover:shadow-lg transition-all duration-300 ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                <div className="text-sm font-black text-emerald-500 mb-2">STEP {step.num} — {step.title}</div>
                <p className="text-gray-700 text-lg font-medium">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* 6. REAL FARMER STORY SECTION */}
      <section className="py-24 bg-white px-6 md:px-12 max-w-[1440px] mx-auto">
        <h2 className="text-3xl md:text-5xl font-black text-center text-gray-900 mb-6">Imagine This.</h2>
        <p className="text-xl text-gray-600 text-center max-w-2xl mx-auto italic mb-16">
          "A farmer notices that his cow has fever, excessive salivation and unusual mouth lesions."
        </p>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          {/* Without */}
          <div className="bg-red-50/50 rounded-3xl p-8 md:p-12 border border-red-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-100 rounded-bl-full opacity-50 -z-10"></div>
            <h3 className="text-2xl font-black text-red-900 mb-8 pb-4 border-b border-red-200 flex items-center justify-between">
              Without Pashu Rakshak
              <span className="material-symbols-outlined text-4xl text-red-300">cancel</span>
            </h3>
            <ul className="space-y-6">
              {[
                'Uncertainty about the disease and urgency.',
                'Time spent searching and traveling for veterinary help.',
                'Delayed reporting leading to worse outcomes.',
                'Nearby cases remain unnoticed by the community.'
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <span className="material-symbols-outlined text-red-500 mt-1 shrink-0">close</span>
                  <span className="text-gray-700 text-lg">{item}</span>
                </div>
              ))}
            </ul>
          </div>

          {/* With */}
          <div className="bg-emerald-50/80 rounded-3xl p-8 md:p-12 border border-emerald-200 relative overflow-hidden shadow-lg shadow-emerald-900/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-200 rounded-bl-full opacity-50 -z-10"></div>
            <h3 className="text-2xl font-black text-[#004c22] mb-8 pb-4 border-b border-emerald-200 flex items-center justify-between">
              With Pashu Rakshak
              <span className="material-symbols-outlined text-4xl text-emerald-400">check_circle</span>
            </h3>
            <ul className="space-y-6">
              {[
                'Symptoms checked early via AI screening.',
                'Possible disease and urgency clearly shown.',
                'Nearest available vet identified instantly.',
                'Suspected case reported digitally.',
                'Potential disease clusters become visible.',
                'Prevention guidance reaches the entire community.'
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <span className="material-symbols-outlined text-emerald-600 mt-1 shrink-0">task_alt</span>
                  <span className="text-gray-800 font-medium text-lg">{item}</span>
                </div>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-2xl font-black text-[#004c22]">
            One early report can help protect an entire livestock community.
          </p>
        </div>
      </section>


      {/* 9. TRUST / ECOSYSTEM SECTION */}
      <section className="py-24 bg-white relative overflow-hidden">
        {/* Subtle background network graphic */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
             <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
               <path d="M 40 0 L 0 0 0 40" fill="none" stroke="black" strokeWidth="1"/>
             </pattern>
             <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
          <h2 className="text-3xl md:text-5xl font-black text-center text-gray-900 mb-16">One Connected Network</h2>
          
          <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
            
            <div className="flex flex-col items-center text-center max-w-xs z-10 bg-white p-6 rounded-3xl shadow-xl border border-gray-100 hover:scale-105 transition-transform">
              <div className="w-24 h-24 rounded-full bg-emerald-100 text-[#004c22] flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-5xl">agriculture</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Farmer</h3>
              <p className="text-emerald-600 font-bold uppercase tracking-wider text-sm mb-4">Detect • Report • Protect</p>
              <p className="text-gray-500 text-sm">Empowered to act quickly at the first sign of illness.</p>
            </div>

            {/* Connection Line */}
            <div className="hidden md:block w-16 h-1 bg-gradient-to-r from-emerald-200 to-blue-200 rounded-full"></div>
            <div className="md:hidden h-8 w-1 bg-gradient-to-b from-emerald-200 to-blue-200 rounded-full my-2"></div>

            <div className="flex flex-col items-center text-center max-w-xs z-10 bg-white p-6 rounded-3xl shadow-xl border border-gray-100 hover:scale-105 transition-transform">
              <div className="w-24 h-24 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-5xl">stethoscope</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Veterinarian</h3>
              <p className="text-blue-600 font-bold uppercase tracking-wider text-sm mb-4">Review • Respond • Treat</p>
              <p className="text-gray-500 text-sm">Connected directly to cases that need immediate clinical attention.</p>
            </div>

            {/* Connection Line */}
            <div className="hidden md:block w-16 h-1 bg-gradient-to-r from-blue-200 to-purple-200 rounded-full"></div>
            <div className="md:hidden h-8 w-1 bg-gradient-to-b from-blue-200 to-purple-200 rounded-full my-2"></div>

            <div className="flex flex-col items-center text-center max-w-xs z-10 bg-white p-6 rounded-3xl shadow-xl border border-gray-100 hover:scale-105 transition-transform">
              <div className="w-24 h-24 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-5xl">account_balance</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Administration</h3>
              <p className="text-purple-600 font-bold uppercase tracking-wider text-sm mb-4">Monitor • Detect • Coordinate</p>
              <p className="text-gray-500 text-sm">Real-time visibility into outbreak clusters for rapid resource deployment.</p>
            </div>

          </div>
        </div>
      </section>


      {/* FOOTER */}
      <footer className="bg-black text-gray-400 py-12 px-6 md:px-12 border-t border-gray-800">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex flex-col items-center lg:items-start">
            <div className="mb-4 bg-white/95 inline-block px-4 py-2 rounded-xl">
              <img src="/main_logo.png" alt="Pashu Rakshak" className="h-10 object-contain" />
            </div>
            <div className="text-sm font-semibold tracking-wider text-gray-500 uppercase">Detect Early. Treat Faster. Protect More.</div>
          </div>
          
          <div className="text-xs text-center lg:text-left text-gray-600 max-w-md">
            <span className="text-emerald-500 font-bold block mb-1">EMERGENCY HELPLINE: 1962</span>
            © 2026 Government of India — Department of Animal Husbandry & Dairying.
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm font-bold text-gray-500">
            <Link to="/symptoms" className="hover:text-emerald-400 transition-colors">AI Screening</Link>
            <Link to="/vets" className="hover:text-emerald-400 transition-colors">Veterinarians</Link>
            <Link to="/report/new" className="hover:text-emerald-400 transition-colors">Report Disease</Link>
            <Link to="/legal?type=privacy" className="hover:text-white transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
