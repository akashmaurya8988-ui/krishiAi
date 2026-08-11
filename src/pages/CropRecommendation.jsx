import { useState } from 'react';
import Navbar from '../components/Navbar';
import { auth } from '../config/firebase';
import { Leaf, AlertTriangle } from 'lucide-react';

export default function CropRecommendation() {
  const [formData, setFormData] = useState({
    N: '', P: '', K: '', temperature: '', humidity: '', ph: '', rainfall: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getRecommendation = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const token = await auth.currentUser?.getIdToken();
      // Using 127.0.0.1 to prevent the network hang we fixed earlier!
      const response = await fetch('http://127.0.0.1:5000/api/crop/recommend', {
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
      setError("Failed to connect to AI Server. Is Flask running?");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-krishi-light">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 mt-8">
        <div className="bg-white rounded-2xl shadow-md p-8">
          <div className="flex items-center mb-6 border-b pb-4">
            <div className="bg-green-100 p-3 rounded-full text-green-700 mr-4">
              <Leaf size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">AI Crop Recommendation</h2>
              <p className="text-gray-500">Enter your soil and weather data to get AI-driven suggestions.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <form onSubmit={getRecommendation} className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Nitrogen (N)</label>
                    <input type="number" name="N" value={formData.N} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Phosphorus (P)</label>
                    <input type="number" name="P" value={formData.P} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Potassium (K)</label>
                    <input type="number" name="K" value={formData.K} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Temp (°C)</label>
                    <input type="number" step="0.1" name="temperature" value={formData.temperature} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Humidity (%)</label>
                    <input type="number" step="0.1" name="humidity" value={formData.humidity} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Soil pH</label>
                    <input type="number" step="0.1" name="ph" value={formData.ph} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" placeholder="e.g. 6.5" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Rainfall (mm)</label>
                    <input type="number" step="0.1" name="rainfall" value={formData.rainfall} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="w-full bg-krishi-primary text-white font-bold py-3 rounded-lg hover:bg-krishi-dark transition disabled:opacity-50 mt-4">
                  {loading ? 'Analyzing Data...' : 'Get Recommendation'}
                </button>
              </form>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 flex flex-col justify-center items-center text-center">
              {error && <div className="text-red-500 font-bold mb-4">{error}</div>}
              
              {!result && !error && (
                <div className="text-gray-400">
                  <Leaf size={64} className="mx-auto mb-4 opacity-50" />
                  <p>Awaiting data to analyze...</p>
                </div>
              )}

              {result && (
                <div className="w-full animate-fade-in">
                  <p className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-2">Best Crop to Plant</p>
                  <h3 className="text-4xl font-extrabold text-green-700 mb-4">{result.recommended_crop}</h3>
                  
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-6">
                    <p className="text-sm text-gray-600">AI Confidence Score</p>
                    <div className="flex items-center justify-center mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mr-3">
                        <div className="bg-green-600 h-2.5 rounded-full" style={{width: `${result.confidence_score}%`}}></div>
                      </div>
                      <span className="text-sm font-bold text-gray-700">{result.confidence_score}%</span>
                    </div>
                  </div>

                  {/* AI Safety Disclaimer */}
                  <div className="flex items-start bg-yellow-50 p-3 rounded-lg text-left border border-yellow-200">
                    <AlertTriangle size={20} className="text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-yellow-800">
                      <strong>Disclaimer:</strong> This is an AI-generated estimate based on given parameters. Please consult with a local agricultural expert before making major financial farming decisions.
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