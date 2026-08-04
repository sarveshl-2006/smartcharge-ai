import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      dashboard: 'Dashboard', energy: 'Energy Management', history: 'Charging History',
      analytics: 'AI Analytics', system: 'System Status', settings: 'Settings',
      alerts: 'Alerts', users: 'User Management', kpi: 'KPI Dashboard',
      scada: 'SCADA Diagram', audit: 'Audit Log',
      login: 'Login', logout: 'Logout', email: 'Email Address', password: 'Password',
      loginBtn: 'Login to Dashboard', welcome: 'Welcome back!',
      vehicleId: 'Vehicle ID', voltage: 'Voltage', current: 'Current', power: 'Power',
      temperature: 'Temperature', soc: 'SOC', soh: 'SOH', chargingStatus: 'Charging Status',
      batteryHealth: 'Battery Health', relayStatus: 'Relay Status', systemStatus: 'System Status',
      energySource: 'Energy Source', solarVoltage: 'Solar Voltage', gridStatus: 'Grid Status',
      totalEnergy: 'Total Energy', co2Saved: 'CO₂ Saved', efficiency: 'Efficiency',
      liveMonitor: 'Live Battery Monitor', chargingProgress: 'Charging Progress',
      quickStatus: 'Quick Status Overview', save: 'Save', cancel: 'Cancel',
      refresh: 'Refresh', export: 'Export', search: 'Search',
      active: 'Active', inactive: 'Inactive', online: 'Online', offline: 'Offline',
      charging: 'Charging', idle: 'Idle', fault: 'Fault', complete: 'Complete',
      good: 'Good', fair: 'Fair', poor: 'Poor',
    }
  },
  ta: {
    translation: {
      dashboard: 'டாஷ்போர்டு', energy: 'ஆற்றல் மேலாண்மை', history: 'சார்ஜிங் வரலாறு',
      analytics: 'AI பகுப்பாய்வு', system: 'கணினி நிலை', settings: 'அமைப்புகள்',
      alerts: 'எச்சரிக்கைகள்', users: 'பயனர் மேலாண்மை', kpi: 'KPI டாஷ்போர்டு',
      scada: 'SCADA வரைபடம்', audit: 'தணிக்கை பதிவு',
      login: 'உள்நுழைவு', logout: 'வெளியேறு', email: 'மின்னஞ்சல்', password: 'கடவுச்சொல்',
      loginBtn: 'டாஷ்போர்டில் உள்நுழைக', welcome: 'மீண்டும் வரவேற்கிறோம்!',
      vehicleId: 'வாகன ID', voltage: 'மின்னழுத்தம்', current: 'மின்னோட்டம்', power: 'சக்தி',
      temperature: 'வெப்பநிலை', soc: 'சார்ஜ் நிலை', soh: 'ஆரோக்கிய நிலை', chargingStatus: 'சார்ஜிங் நிலை',
      batteryHealth: 'பேட்டரி ஆரோக்கியம்', relayStatus: 'ரிலே நிலை', systemStatus: 'கணினி நிலை',
      energySource: 'ஆற்றல் மூலம்', solarVoltage: 'சூரிய மின்னழுத்தம்', gridStatus: 'கிரிட் நிலை',
      totalEnergy: 'மொத்த ஆற்றல்', co2Saved: 'CO₂ சேமிப்பு', efficiency: 'திறன்',
      liveMonitor: 'நேரடி பேட்டரி கண்காணிப்பு', chargingProgress: 'சார்ஜிங் முன்னேற்றம்',
      quickStatus: 'விரைவு நிலை கண்ணோட்டம்', save: 'சேமி', cancel: 'ரத்து செய்',
      refresh: 'புதுப்பி', export: 'ஏற்றுமதி', search: 'தேடு',
      active: 'செயலில்', inactive: 'செயலற்ற', online: 'ஆன்லைன்', offline: 'ஆஃப்லைன்',
      charging: 'சார்ஜிங்', idle: 'செயலற்ற', fault: 'தோல்வி', complete: 'முடிந்தது',
      good: 'நல்லது', fair: 'சராசரி', poor: 'மோசம்',
    }
  },
  hi: {
    translation: {
      dashboard: 'डैशबोर्ड', energy: 'ऊर्जा प्रबंधन', history: 'चार्जिंग इतिहास',
      analytics: 'AI विश्लेषण', system: 'सिस्टम स्थिति', settings: 'सेटिंग्स',
      alerts: 'अलर्ट', users: 'उपयोगकर्ता प्रबंधन', kpi: 'KPI डैशबोर्ड',
      scada: 'SCADA आरेख', audit: 'ऑडिट लॉग',
      login: 'लॉगिन', logout: 'लॉगआउट', email: 'ईमेल पता', password: 'पासवर्ड',
      loginBtn: 'डैशबोर्ड में लॉगिन करें', welcome: 'वापस स्वागत है!',
      vehicleId: 'वाहन ID', voltage: 'वोल्टेज', current: 'करंट', power: 'शक्ति',
      temperature: 'तापमान', soc: 'चार्ज स्तर', soh: 'स्वास्थ्य स्तर', chargingStatus: 'चार्जिंग स्थिति',
      batteryHealth: 'बैटरी स्वास्थ्य', relayStatus: 'रिले स्थिति', systemStatus: 'सिस्टम स्थिति',
      energySource: 'ऊर्जा स्रोत', solarVoltage: 'सौर वोल्टेज', gridStatus: 'ग्रिड स्थिति',
      totalEnergy: 'कुल ऊर्जा', co2Saved: 'CO₂ बचत', efficiency: 'दक्षता',
      liveMonitor: 'लाइव बैटरी मॉनिटर', chargingProgress: 'चार्जिंग प्रगति',
      quickStatus: 'त्वरित स्थिति अवलोकन', save: 'सहेजें', cancel: 'रद्द करें',
      refresh: 'रीफ्रेश', export: 'निर्यात', search: 'खोजें',
      active: 'सक्रिय', inactive: 'निष्क्रिय', online: 'ऑनलाइन', offline: 'ऑफलाइन',
      charging: 'चार्जिंग', idle: 'निष्क्रिय', fault: 'खराबी', complete: 'पूर्ण',
      good: 'अच्छा', fair: 'ठीक', poor: 'खराब',
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('language') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});

export default i18n;
