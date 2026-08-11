import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getProfile } from '../services/profileService';
import { auth } from '../config/firebase';
import { 
  CloudSun, Leaf, Bug, Droplets, TrendingUp, MessageCircle, Bell, Activity,
  Sun, Cloud, CloudRain, CloudLightning, CloudSnow
} from 'lucide-react';

// Helper function to interpret WMO weather codes into UI elements
const getWeatherUI = (code) => {
  if (code === 0) return { text: 'Clear Sky', icon: <Sun size={48} className="mx-auto text-yellow-500 mb-3" /> };
  if (code >= 1 && code <= 3) return { text: 'Partly Cloudy', icon: <CloudSun size={48} className="mx-auto text-blue-400 mb-3" /> };
  if (code >= 45 && code <= 48) return { text: 'Foggy', icon: <Cloud size={48} className="mx-auto text-gray-400 mb-3" /> };
  if (code >= 51 && code <= 67) return { text: 'Rainy', icon: <CloudRain size={48} className="mx-auto text-blue-500 mb-3" /> };
  if (code >= 71 && code <= 77) return { text: 'Snow', icon: <CloudSnow size={48} className="mx-auto text-blue-200 mb-3" /> };
  if (code >= 95) return { text: 'Thunderstorms', icon: <CloudLightning size={48} className="mx-auto text-purple-500 mb-3" /> };
  return { text: 'Unknown', icon: <Cloud size={48} className="mx-auto text-gray-400 mb-3" /> };
};

export default function Dashboard() {
  const [userName, setUserName] = useState('Kisan');
  const [loading, setLoading] = useState(true);
  
  // New Weather State
  const [weather, setWeather] = useState({
    temp: '--',
    condition: 'Locating...',
    icon: <CloudSun size={48} className="mx-auto text-gray-300 mb-3 animate-pulse" />
  });

  useEffect(() => {
    let isMounted = true;

    // 🛑 1. Profile Fetch Failsafe (From Phase 4)
    const emergencyUnlock = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 1500);

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const res = await getProfile();
          if (isMounted && res && res.success && res.data) {
            setUserName(res.data.name || 'Kisan');
          }
        } catch (error) {
          console.error("Dashboard backend fetch error:", error);
        }
      }
      if (isMounted) {
        setLoading(false);
        clearTimeout(emergencyUnlock); 
      }
    });

    // 🌤️ 2. Weather Engine
    const fetchWeather = async (lat, lon) => {
      try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await response.json();
        
        if (data.current_weather && isMounted) {
          const ui = getWeatherUI(data.current_weather.weathercode);
          setWeather({
            temp: data.current_weather.temperature,
            condition: ui.text,
            icon: ui.icon
          });
        }
      } catch (error) {
        if (isMounted) setWeather(prev => ({ ...prev, condition: 'Weather unavailable' }));
      }
    };

    // Try to get user's location, fallback to Central India (Jabalpur) if denied/slow
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => fetchWeather(position.coords.latitude, position.coords.longitude),
        (error) => fetchWeather(23.1815, 79.9864) // Fallback to Jabalpur, MP
      );
    } else {
      fetchWeather(23.1815, 79.9864);
    }

    return () => {
      isMounted = false;
      unsubscribe();
      clearTimeout(emergencyUnlock);
    };
  }, []);

  const actionCards = [
    { title: 'Crop Recommendation', desc: 'AI-based best crop suggestions', icon: <Leaf size={32} />, color: 'bg-green-100 text-green-700', link: '/crop-recommend' },
    { title: 'Disease Detection', desc: 'Upload photo to detect disease', icon: <Bug size={32} />, color: 'bg-red-100 text-red-700', link: '/disease-detect' },
    { title: 'Fertilizer Advice', desc: 'Get smart fertilizer plans', icon: <Droplets size={32} />, color: 'bg-blue-100 text-blue-700', link: '/fertilizer' },
    { title: 'Market Prices', desc: 'Check current & predicted prices', icon: <TrendingUp size={32} />, color: 'bg-purple-100 text-purple-700', link: '/market' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-krishi-light">
         <Activity size={48} className="text-krishi-primary animate-spin mb-4" />
         <div className="font-bold text-xl text-krishi-dark">Loading Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8 border-l-4 border-krishi-primary flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Welcome back, {userName}! 🌾</h1>
            <p className="text-gray-500 mt-1">Here is what's happening on your farm today.</p>
          </div>
          <button className="bg-krishi-light p-3 rounded-full text-krishi-primary hover:bg-green-100 transition">
            <Bell size={24} />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Activity className="mr-2 text-krishi-primary" size={20} /> AI Farm Tools
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {actionCards.map((card, idx) => (
                  <Link to={card.link} key={idx} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 group flex items-start space-x-4">
                    <div className={`p-4 rounded-lg ${card.color} group-hover:scale-110 transition-transform`}>
                      {card.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{card.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">{card.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* AI Chatbot Banner */}
            <div className="bg-gradient-to-r from-krishi-dark to-krishi-primary rounded-xl p-6 text-white shadow-md flex flex-col md:flex-row items-center justify-between">
              <div className="mb-4 md:mb-0">
                <h3 className="text-xl font-bold flex items-center mb-2">
                  <MessageCircle className="mr-2" /> KrishiMitra AI Assistant
                </h3>
                <p className="text-green-50 text-sm max-w-md">Have a farming question? Ask our AI assistant in Hindi, English, or Hinglish for instant agricultural guidance.</p>
              </div>
              <Link to="/chat" className="bg-white text-krishi-dark font-bold px-6 py-3 rounded-lg hover:bg-gray-100 transition shadow-sm whitespace-nowrap">
                Chat Now
              </Link>
            </div>
          </div>

          {/* Right Column - Widgets */}
          <div className="space-y-8">
            
            {/* LIVE Weather Widget */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 flex items-center mb-4">
                <CloudSun className="mr-2 text-blue-500" /> Live Weather
              </h3>
              <div className="text-center py-6 bg-blue-50 rounded-lg transition-all">
                {weather.icon}
                <p className="text-3xl font-extrabold text-gray-800">{weather.temp}°C</p>
                <p className="text-gray-600 font-medium text-sm mt-1">{weather.condition}</p>
                
                <div className="mt-4 flex justify-center space-x-2 text-xs text-blue-600">
                   <span className="bg-blue-100 px-2 py-1 rounded-md">Live Sync</span>
                   <span className="bg-blue-100 px-2 py-1 rounded-md">Open-Meteo API</span>
                </div>
              </div>
            </div>

            {/* Recent Activity Placeholder */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4">Recent Activity</h3>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="h-2 w-2 mt-2 rounded-full bg-krishi-primary mr-3"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Checked Fertilizer Plan</p>
                    <p className="text-xs text-gray-500">Recently</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="h-2 w-2 mt-2 rounded-full bg-red-400 mr-3"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Scanned Crop Image</p>
                    <p className="text-xs text-gray-500">Recently</p>
                  </div>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}