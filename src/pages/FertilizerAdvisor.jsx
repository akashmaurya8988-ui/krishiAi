import { useState } from 'react';
import Navbar from '../components/Navbar';
import { auth } from '../config/firebase';
import { Droplets, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function FertilizerAdvisor() {
  const [formData, setFormData] = useState({
    soilType: 'Loamy',
    cropType: 'Rice',
    temperature: '',
    humidity: '',
    moisture: '',
    nitrogen: '',
    phosphorus: '',
    potassium: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const soils = ['Sandy', 'Loamy', 'Black', 'Red', 'Clayey'];
  const crops = ['Rice', 'Maize', 'Sugarcane', 'Cotton', 'Wheat', 'Tobacco', 'Barley', 'Millets', 'Oil seeds', 'Pulses'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch('http://127.0.0.1:5000/api/fertilizer/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Failed to connect to AI server. Is Flask running?");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-krishi-light">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 mt-8">
        <div className="bg-white rounded-2xl shadow-md p-8">
          <div className="flex items-center mb-6 border-b pb-4">
            <div className="bg-blue-100 p-3 rounded-full text-blue-700 mr-4">
              <Droplets size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Smart Fertilizer Advisor</h2>
              <p className="text-gray-500">Get tailored fertilizer plans based on your soil composition and crop type.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Soil Type</label>
                  <select name="soilType" value={formData.soilType} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                    {soils.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Crop Type</label>
                  <select name="cropType" value={formData.cropType} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                    {crops.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Temp (°C)</label>
                  <input type="number" step="0.1" name="temperature" value={formData.temperature} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Humidity (%)</label>
                  <input type="number" step="0.1" name="humidity" value={formData.humidity} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Moisture (%)</label>
                  <input type="number" step="0.1" name="moisture" value={formData.moisture} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nitrogen (N)</label>
                  <input type="number" name="nitrogen" value={formData.nitrogen} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Phosphorus (P)</label>
                  <input type="number" name="phosphorus" value={formData.phosphorus} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Potassium (K)</label>
                  <input type="number" name="potassium" value={formData.potassium} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 mt-4">
                {loading ? 'Calculating Plan...' : 'Get Fertilizer Advice'}
              </button>
            </form>

            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 flex flex-col justify-center items-center text-center">
              {error && <div className="text-red-500 font-bold mb-4">{error}</div>}
              
              {!result && !error && (
                <div className="text-gray-400">
                  <Droplets size={64} className="mx-auto mb-4 opacity-50" />
                  <p>Provide parameters to receive fertilizer guidance.</p>
                </div>
              )}

              {result && (
                <div className="w-full animate-fade-in text-left">
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Recommended Fertilizer</p>
                  <h3 className="text-3xl font-extrabold text-blue-700 mb-4 flex items-center">
                    <CheckCircle2 className="mr-2 text-blue-500" /> {result.recommended_fertilizer}
                  </h3>
                  
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-4">
                    <p className="text-xs font-bold text-gray-500 mb-1">Application Guidance</p>
                    <p className="text-sm text-gray-700">{result.advice}</p>
                  </div>

                  <div className="flex items-start bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                    <AlertTriangle size={18} className="text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-yellow-800">
                      <strong>Safety Note:</strong> Always wear protective gear when applying chemical fertilizers and ensure proper field irrigation post-application.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}