import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { predictDiseaseOffline } from '../lib/offlineRuleEngine';

export const SymptomChecker = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { role } = useAuth();
  const [species, setSpecies] = useState('cow');
  // Pre-select some to match the screenshot state
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);

  const livestockOptions = [
    { id: 'cow', name: 'Cow', icon: 'cruelty_free' },
    { id: 'buffalo', name: 'Buffalo', icon: 'pets' },
    { id: 'goat', name: 'Goat', icon: 'bug_report' },
    { id: 'sheep', name: 'Sheep', icon: 'pest_control' },
    { id: 'poultry', name: 'Poultry', icon: 'flutter_dash' }
  ];

  const commonSymptoms = [
    { id: 'high_fever', name: 'High Fever', desc: 'Body temperature above normal limits.', icon: 'device_thermostat' },
    { id: 'mouth_blisters', name: 'Mouth Blisters', desc: 'Visible sores or lesions in or around the mouth.', icon: 'coronavirus' },
    { id: 'drooling', name: 'Drooling', desc: 'Excessive salivation or froth from the mouth.', icon: 'water_drop' },
    { id: 'skin_nodules', name: 'Skin Nodules', desc: 'Lumps or raised bumps on the animal\'s skin.', icon: 'radio_button_checked' },
  ];

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handlePredict = async () => {
    setLoading(true);
    
    // ===== OFFLINE-FIRST: Try local rule engine when no internet =====
    if (!navigator.onLine) {
      const offlineResult = predictDiseaseOffline(species, selectedSymptoms);
      if (offlineResult) {
        setPrediction(offlineResult);
        setLoading(false);
        return;
      } else {
        alert('You are offline. The local rule engine could not match your symptoms. Please connect to the internet for AI-powered analysis.');
        setLoading(false);
        return;
      }
    }

    // Create an abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
    
    try {
      // Allow fallback to hardcoded Groq key if Vite server wasn't restarted
      const groqKey = import.meta.env.VITE_GROQ_API_KEY;
      const openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY;

      const selectedNames = selectedSymptoms.map(id => commonSymptoms.find(s => s.id === id)?.name).join(', ');
      
      const prompt = `You are a veterinary AI assistant. A farmer has reported the following symptoms in their ${species}: ${selectedNames}. 
      Analyze the symptoms and return a JSON object ONLY with the following structure, no other text:
      {
        "disease": "Name of the most likely disease",
        "match": 85,
        "urgency": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
        "desc": "A short, 2 sentence explanation of why you suspect this disease.",
        "steps": [
          { "icon": "medical_services", "title": "Step 1 Title", "text": "Step 1 description" },
          { "icon": "clean_hands", "title": "Step 2 Title", "text": "Step 2 description" }
        ]
      }`;

      let response;
      let isGroq = false;

      // Try Groq first
      if (groqKey) {
        try {
          response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            signal: controller.signal,
            headers: {
              "Authorization": `Bearer ${groqKey}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "qwen/qwen3.8-27b", // Tested and working on this key
              messages: [{ role: "user", content: prompt }]
            })
          });
          isGroq = true;
        } catch (e) {
          console.warn("Groq fetch failed, falling back to OpenRouter", e);
        }
      }

      // Fallback to OpenRouter if Groq failed or wasn't available
      if (!response || !response.ok) {
        if (!openRouterKey) {
          throw new Error("Both Groq and OpenRouter API keys are missing/failing.");
        }
        response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Authorization": `Bearer ${openRouterKey}`,
            "HTTP-Referer": window.location.href,
            "X-Title": "Pashu Raksha",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "openrouter/free",
            messages: [{ role: "user", content: prompt }]
          })
        });
        isGroq = false;
      }

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Rate limit reached. Please wait 1 minute before trying again.");
        }
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      if (!data.choices || !data.choices[0]) {
        throw new Error("Invalid response format from API.");
      }
      
      const content = data.choices[0].message.content;
      console.log(`RAW AI RESPONSE (${isGroq ? 'GROQ' : 'OPENROUTER'}):`, content);
      
      // Extremely safe JSON extraction without regex backtracking
      let jsonString = content;
      const firstBrace = content.indexOf('{');
      const lastBrace = content.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonString = content.substring(firstBrace, lastBrace + 1);
      }

      console.log("EXTRACTED JSON STRING:", jsonString);
      const parsedPrediction = JSON.parse(jsonString);
      
      // Basic validation
      if (!parsedPrediction.disease || !parsedPrediction.steps) {
         throw new Error("AI did not return the correct data structure.");
      }
      
      setPrediction(parsedPrediction);
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error("AI Analysis Error:", err);
      
      if (err.name === 'AbortError') {
        alert("The AI is taking too long to respond (timeout). Free models are currently busy. Please try again.");
      } else {
        alert(`${err.message || 'Unknown error'}. Check console for details.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const dashboardLink = role === 'veterinarian' || role === 'vet' ? '/vet/portal' : '/dashboard';

  return (
    <div className="flex flex-col pt-4 pb-12 w-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Link to={dashboardLink} className="text-gray-500 hover:text-gray-900 transition-colors">
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </Link>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">{t('symptom_checker_title')}</h1>
        </div>
        <p className="text-gray-500">{t('symptom_checker_subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 ml-0 lg:ml-8">
        
        {/* LEFT COLUMN: Inputs */}
        <div className="flex flex-col gap-6">
          
          {/* Step 1 */}
          <div className="bg-gray-50/50 border border-gray-200 rounded-2xl p-6">
            <h3 className="font-bold text-[#004c22] text-lg mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">pets</span>
              {t('step1_livestock')}
            </h3>
            <div className="flex flex-wrap gap-4">
              {livestockOptions.map(animal => (
                <button
                  key={animal.id}
                  onClick={() => setSpecies(animal.id)}
                  className={`w-24 h-28 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${
                    species === animal.id 
                      ? 'border-[#004c22] bg-green-50/30' 
                      : 'border-gray-100 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${species === animal.id ? 'bg-green-100 text-[#004c22]' : 'bg-gray-100 text-gray-400'}`}>
                    <span className="material-symbols-outlined">{animal.icon}</span>
                  </div>
                  <span className={`text-xs font-bold ${species === animal.id ? 'text-[#004c22]' : 'text-gray-500'}`}>
                    {t(animal.id)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-gray-50/50 border border-gray-200 rounded-2xl p-6">
            <h3 className="font-bold text-[#004c22] text-lg mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">search</span>
              {t('step2_symptoms')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {commonSymptoms.map(sym => {
                const isSelected = selectedSymptoms.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    onClick={() => toggleSymptom(sym.id)}
                    className={`text-left p-4 rounded-xl border-2 flex flex-col gap-1 transition-all ${
                      isSelected 
                        ? 'border-[#004c22] bg-green-50/20' 
                        : 'border-gray-100 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <div className="flex items-center gap-2">
                        <div className={`w-5 h-5 rounded flex items-center justify-center ${isSelected ? 'bg-[#004c22] text-white' : 'border-2 border-gray-300'}`}>
                          {isSelected && <span className="material-symbols-outlined text-[14px] font-bold">check</span>}
                        </div>
                        <span className={`font-bold text-sm ${isSelected ? 'text-[#004c22]' : 'text-gray-700'}`}>{t(sym.id)}</span>
                      </div>
                      <span className={`material-symbols-outlined text-lg ${isSelected ? 'text-red-500' : 'text-gray-400'}`}>{sym.icon}</span>
                    </div>
                    <p className="text-xs text-gray-500 pl-7 leading-relaxed">{t(`${sym.id}_desc`)}</p>
                  </button>
                );
              })}
            </div>
            
            <div className="flex justify-end">
              <button 
                onClick={handlePredict}
                disabled={loading || selectedSymptoms.length === 0}
                className="bg-[#004c22] text-white font-bold px-6 py-3 rounded-full flex items-center gap-2 hover:bg-[#003818] transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
              >
                <span className="material-symbols-outlined">memory</span>
                {loading ? t('analyzing_symptoms') : t('analyze_symptoms')}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Results */}
        <div className="flex flex-col">
          {prediction ? (
            <div className="bg-white border-2 border-red-600 rounded-2xl overflow-hidden shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col h-full">
              {/* Result Header */}
              <div className="bg-[#b91c1c] text-white p-5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-3xl">warning</span>
                  <h3 className="font-bold text-xl uppercase tracking-wider leading-tight">{t('ai_prediction_result')}</h3>
                </div>
                <div className="bg-white text-red-700 text-xs font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-sm">
                  {prediction.urgency} Urgency
                </div>
              </div>

              {/* Result Body */}
              <div className="p-6 flex-grow flex flex-col">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{t('primary_suspect')}</span>
                <h2 className="text-2xl md:text-3xl font-black text-[#b91c1c] mb-6 leading-tight">
                  {prediction.disease}
                </h2>
                
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-grow bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-[#b91c1c] h-full rounded-full" style={{ width: `${prediction.match}%` }}></div>
                  </div>
                  <div className="text-right">
                    <span className="block text-sm font-black text-gray-800 leading-none">{prediction.match}%</span>
                    <span className="block text-[10px] text-gray-500 font-bold uppercase mt-1">{t('match')}</span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                  {prediction.desc}
                </p>

                {/* Immediate Steps Box */}
                <div className="bg-[#eefcf2] border border-green-200 rounded-xl p-5 mb-auto">
                  <div className="flex justify-between items-start mb-4">
                    <p className="font-bold text-red-800 flex items-center justify-center gap-2">
                      <span className="material-symbols-outlined">warning</span>
                      {t('emergency_warning')}
                    </p>
                    <button className="text-[#004c22] hover:bg-green-100 p-1 rounded-full transition-colors">
                      <span className="material-symbols-outlined">volume_up</span>
                    </button>
                  </div>
                  
                  <ul className="flex flex-col gap-3">
                    {prediction.steps.map((step: any, idx: number) => (
                      <li key={idx} className="flex items-start gap-3 text-sm">
                        <span className="material-symbols-outlined text-[#004c22] text-lg mt-0.5">{step.icon}</span>
                        <p className="text-gray-700">
                          <strong className="text-gray-900">{step.title}:</strong> {step.text}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <a href="tel:1962" className="bg-[#b91c1c] text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 hover:bg-red-800 transition-colors shadow-md">
                    <span className="material-symbols-outlined">call</span>
                    {t('call_veterinarian')}
                  </a>
                  <Link to="/vets" className="border-2 border-[#b91c1c] text-[#b91c1c] font-bold py-3 rounded-lg flex justify-center items-center gap-2 hover:bg-red-50 transition-colors">
                    <span className="material-symbols-outlined">location_on</span>
                    {t('find_nearest_vet')}
                  </Link>
                </div>
                
                <p className="text-[10px] text-gray-400 text-center mt-6 italic">
                  {t('ai_disclaimer')}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-full border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-8 text-gray-400 bg-gray-50/50">
              <span className="material-symbols-outlined text-6xl mb-4 opacity-50">query_stats</span>
              <p className="text-center font-medium">{t('select_symptoms_msg')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
