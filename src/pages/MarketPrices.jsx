import { useState } from 'react';
import Navbar from '../components/Navbar';
import { auth } from '../config/firebase';
import { TrendingUp, MapPin, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

export default function MarketPrices() {
  const [formData, setFormData] = useState({
    crop: 'Wheat',
    state: 'Madhya Pradesh',
    month: '4' // April by default
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const crops = ['Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Soybean', 'Tomato', 'Onion', 'Potato'];
  const states = ['Maharashtra', 'Punjab', 'Uttar Pradesh', 'Madhya Pradesh', 'Gujarat', 'Karnataka', 'Andhra Pradesh'];
  const months = [
    { name: 'January', val: 1 }, { name: 'February', val: 2 }, { name: 'March', val: 3 },
    { name: 'April', val: 4 }, { name: 'May', val: 5 }, { name: 'June', val: 6 },
    { name: 'July', val: 7 }, { name: 'August', val: 8 }, { name: 'September', val: 9 },
    { name: 'October', val: 10 }, { name: 'November', val: 11 }, { name: 'December', val: 12 }
  ];

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const getPrediction = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const token = await auth.currentUser?.getIdToken();
      // Using 127.0.0.1 for stability
      const response = await fetch('http://127.0.0.1:5000/api/market/predict', {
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
      setError("Failed to connect to AI server. Ensure Flask is running.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-krishi-light">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 mt-8">
        <div className="bg-white rounded-2xl shadow-md p-8">
          <div className="flex items-center mb-6 border-b pb-4">
            <div className="bg-purple-100 p-3 rounded-full text-purple-700 mr-4">
              <TrendingUp size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">AI Market Price Predictor</h2>
              <p className="text-gray-500">Forecast future crop prices to maximize your selling profits.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Input Form */}
            <div>
              <form onSubmit={getPrediction} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center">
                    <CheckCircle2 size={16} className="mr-1 text-krishi-primary" /> Crop Type
                  </label>
                  <select name="crop" value={formData.crop} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 bg-gray-50">
                    {crops.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center">
                    <MapPin size={16} className="mr-1 text-blue-500" /> State / Market Hub
                  </label>
                  <select name="state" value={formData.state} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 bg-gray-50">
                    {states.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center">
                    <Calendar size={16} className="mr-1 text-orange-500" /> Target Selling Month
                  </label>
                  <select name="month" value={formData.month} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 bg-gray-50">
                    {months.map(m => <option key={m.val} value={m.val}>{m.name}</option>)}
                  </select>
                </div>

                <button type="submit" disabled={loading} className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 mt-4 shadow-sm">
                  {loading ? 'Analyzing Market Trends...' : 'Predict Price'}
                </button>
              </form>
            </div>

            {/* AI Results */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 flex flex-col justify-center items-center text-center">
              {error && <div className="text-red-500 font-bold mb-4">{error}</div>}
              
              {!result && !error && (
                <div className="text-gray-400">
                  <TrendingUp size={64} className="mx-auto mb-4 opacity-50" />
                  <p>Run a forecast to view AI predicted market prices.</p>
                </div>
              )}

              {result && (
                <div className="w-full animate-fade-in text-center">
                  <p className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-2">Estimated Market Rate</p>
                  
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100 mb-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
                    <h3 className="text-5xl font-extrabold text-gray-800 mb-2">
                      <span className="text-3xl text-gray-400">₹</span>{result.predicted_price}
                    </h3>
                    <p className="text-sm text-purple-600 font-bold bg-purple-100 inline-block px-3 py-1 rounded-full">{result.unit}</p>
                  </div>

                  {/* Contextual Market Tip based on the result */}
                  <div className="flex items-start bg-blue-50 p-4 rounded-lg text-left border border-blue-100 mb-4">
                    <CheckCircle2 size={24} className="text-blue-500 mr-3 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-800">
                      <strong>AI Tip:</strong> Prices tend to dip immediately after a harvest season due to high supply. Consider cold storage if you expect prices to rise in subsequent months.
                    </p>
                  </div>

                  <div className="flex items-start text-left mt-4 text-xs text-gray-500">
                    <AlertCircle size={16} className="mr-2 flex-shrink-0" />
                    <p>Predictions are estimates based on historical AI data and are subject to real-world market volatility and government MSP changes.</p>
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