import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "app_name": "Pashu Rakshak",
      "symptom_checker": "AI Health Checker",
      "find_vet": "Find a Vet",
      "report_outbreak": "Report Disease",
      "vaccinations": "Vaccinations",
      "login": "Login",
      "logout": "Logout",
      "farmer_dashboard": "Kisan Seva Portal",
      "manage_livestock": "Official Livestock Registry & Veterinary Services",
      "my_livestock": "Registered Livestock (NADP)",
      "register_animal": "Register New Animal",
      "check_health": "AI Symptom Checker",
      "hero_title": "Healthy Animals.\nSecure Livelihoods.",
      "hero_subtitle": "स्वस्थ पशु ही समृद्धि, आपके परिवार की सुरक्षा।",
      "use_ai": "USE AI CHECKER",
      "card1_title": "AI Symptom Checker",
      "card1_desc": "Check your animal's health instantly with AI-powered diagnosis based on visible symptoms.",
      "card1_btn": "Try Now",
      "card2_title": "Find a Vet",
      "card2_desc": "Locate the nearest government veterinary dispensary and private authorized medical officers.",
      "card2_btn": "Search Directory",
      "card3_title": "Report Disease Outbreak",
      "card3_desc": "Help protect livestock and humans by reporting any unusual or disease symptoms in your herd to authorities.",
      "card3_btn": "File a Report",
      "card4_title": "Vaccination Schedules & Records",
      "card4_desc": "Keep track of upcoming vaccination schedules, maintain records for upcoming doses, and receive digital health records for each animal.",
      "card4_btn": "Manage Records",
      "gov_banner": "Official GOI-ICAR Prototype for Department of Animal Husbandry | Multilingual Support: English, हिंदी, मराठी",
      "advisory": "LATEST ADVISORY: Free FMD (Foot & Mouth Disease) vaccination drive is active in Pune district till 30-Nov-2025. Contact your nearest government dispensary.",
      "kisan_id": "Kisan ID: MH-8422-9011",
      "aadhar_linked": "Aadhaar Linked",
      "weather_alert": "Weather Alert: Heavy rain expected in next 48 hrs. Keep livestock in dry shelters."
    }
  },
  hi: {
    translation: {
      "app_name": "पशु रक्षक",
      "symptom_checker": "एआई स्वास्थ्य जांच",
      "find_vet": "पशु चिकित्सक खोजें",
      "report_outbreak": "बीमारी की रिपोर्ट करें",
      "vaccinations": "टीकाकरण",
      "login": "लॉग इन करें",
      "logout": "लॉग आउट",
      "farmer_dashboard": "किसान सेवा पोर्टल",
      "manage_livestock": "आधिकारिक पशुधन रजिस्ट्री और पशु चिकित्सा सेवाएं",
      "my_livestock": "पंजीकृत पशुधन (NADP)",
      "register_animal": "नया पशु पंजीकृत करें",
      "check_health": "एआई लक्षण जांच",
      "hero_title": "स्वस्थ पशु।\nसुरक्षित आजीविका।",
      "hero_subtitle": "स्वस्थ पशु ही समृद्धि, आपके परिवार की सुरक्षा।",
      "use_ai": "एआई जांच का उपयोग करें",
      "card1_title": "एआई लक्षण जांचकर्ता",
      "card1_desc": "दृश्यमान लक्षणों के आधार पर एआई-संचालित निदान के साथ अपने पशु के स्वास्थ्य की तुरंत जांच करें।",
      "card1_btn": "अभी आज़माएं",
      "card2_title": "पशु चिकित्सक खोजें",
      "card2_desc": "निकटतम सरकारी पशु चिकित्सा औषधालय और निजी अधिकृत चिकित्सा अधिकारियों का पता लगाएं।",
      "card2_btn": "निर्देशिका खोजें",
      "card3_title": "बीमारी के प्रकोप की रिपोर्ट करें",
      "card3_desc": "अधिकारियों को अपने झुंड में किसी भी असामान्य या बीमारी के लक्षणों की रिपोर्ट करके पशुधन और मनुष्यों की रक्षा करने में मदद करें।",
      "card3_btn": "रिपोर्ट दर्ज करें",
      "card4_title": "टीकाकरण कार्यक्रम और रिकॉर्ड",
      "card4_desc": "आगामी टीकाकरण कार्यक्रमों पर नज़र रखें, आगामी खुराकों के लिए रिकॉर्ड बनाए रखें और प्रत्येक पशु के लिए डिजिटल स्वास्थ्य रिकॉर्ड प्राप्त करें।",
      "card4_btn": "रिकॉर्ड प्रबंधित करें",
      "gov_banner": "पशुपालन विभाग के लिए आधिकारिक GOI-ICAR प्रोटोटाइप | बहुभाषी समर्थन: अंग्रेज़ी, हिंदी, मराठी",
      "advisory": "नवीनतम सलाह: पुणे जिले में 30-नवंबर-2025 तक मुफ्त FMD (खुरपका और मुंहपका रोग) टीकाकरण अभियान सक्रिय है।",
      "kisan_id": "किसान आईडी: MH-8422-9011",
      "aadhar_linked": "आधार लिंक्ड",
      "weather_alert": "मौसम चेतावनी: अगले 48 घंटों में भारी बारिश की उम्मीद है। पशुओं को सूखे आश्रयों में रखें।"
    }
  },
  mr: {
    translation: {
      "app_name": "पशु रक्षक",
      "symptom_checker": "एआय आरोग्य तपासणी",
      "find_vet": "पशुवैद्य शोधा",
      "report_outbreak": "आजाराची नोंद करा",
      "vaccinations": "लसीकरण",
      "login": "लॉगिन करा",
      "logout": "लॉगआउट",
      "farmer_dashboard": "किसान सेवा पोर्टल",
      "manage_livestock": "अधिकृत पशुधन नोंदणी आणि पशुवैद्यकीय सेवा",
      "my_livestock": "नोंदणीकृत पशुधन (NADP)",
      "register_animal": "नवीन प्राण्याची नोंदणी करा",
      "check_health": "एआय लक्षण तपासणी",
      "hero_title": "निरोगी प्राणी.\nसुरक्षित उपजीविका.",
      "hero_subtitle": "स्वस्थ पशु ही समृद्धि, आपके परिवार की सुरक्षा।",
      "use_ai": "एआय तपासणी वापरा",
      "card1_title": "एआय लक्षण तपासक",
      "card1_desc": "दृश्यमान लक्षणांवर आधारित एआय-सक्षम निदानासह आपल्या प्राण्याचे आरोग्य त्वरित तपासा.",
      "card1_btn": "आता वापरून पहा",
      "card2_title": "पशुवैद्य शोधा",
      "card2_desc": "जवळचा सरकारी पशुवैद्यकीय दवाखाना आणि खाजगी अधिकृत वैद्यकीय अधिकारी शोधा.",
      "card2_btn": "निर्देशिका शोधा",
      "card3_title": "आजाराच्या प्रादुर्भावाची नोंद करा",
      "card3_desc": "अधिकार्‍यांना आपल्या कळपातील कोणत्याही असामान्य किंवा आजाराच्या लक्षणांची नोंद करून पशुधन आणि मानवांचे रक्षण करण्यास मदत करा.",
      "card3_btn": "अहवाल दाखल करा",
      "card4_title": "लसीकरण वेळापत्रक आणि रेकॉर्ड",
      "card4_desc": "आगामी लसीकरण वेळापत्रकाचा मागोवा ठेवा, आगामी डोससाठी रेकॉर्ड ठेवा आणि प्रत्येक प्राण्यासाठी डिजिटल आरोग्य रेकॉर्ड मिळवा.",
      "card4_btn": "रेकॉर्ड व्यवस्थापित करा",
      "gov_banner": "पशुसंवर्धन विभागासाठी अधिकृत GOI-ICAR प्रोटोटाइप | बहुभाषिक समर्थन: इंग्रजी, हिंदी, मराठी",
      "advisory": "नवीनतम सल्ला: पुणे जिल्ह्यात ३०-नोव्हेंबर-२०२५ पर्यंत मोफत FMD (लाळ्या खुरकूत रोग) लसीकरण मोहीम सक्रिय आहे.",
      "kisan_id": "किसान आयडी: MH-8422-9011",
      "aadhar_linked": "आधार लिंक केलेले",
      "weather_alert": "हवामान इशारा: पुढील ४८ तासांत मुसळधार पावसाची शक्यता. जनावरांना कोरड्या निवाऱ्यात ठेवा."
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
