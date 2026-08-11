import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/authService';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'FARMER' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const res = await registerUser(formData.name, formData.email, formData.password, formData.role);
    if (res.success) {
      navigate('/dashboard'); // We will build this in Phase 4
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-krishi-light p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md mt-10 mb-10">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-krishi-dark">Create Account</h1>
          <p className="text-gray-500 mt-2">Join KrishiVibhag Mitra AI</p>
        </div>

        {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Full Name</label>
            <input type="text" value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} 
                   className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-krishi-primary" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
            <input type="email" value={formData.email} onChange={(e)=>setFormData({...formData, email: e.target.value})} 
                   className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-krishi-primary" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
            <input type="password" value={formData.password} onChange={(e)=>setFormData({...formData, password: e.target.value})} 
                   className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-krishi-primary" required minLength="6"/>
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Account Type</label>
            <select value={formData.role} onChange={(e)=>setFormData({...formData, role: e.target.value})} 
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-krishi-primary">
              <option value="FARMER">Farmer (किसान)</option>
              <option value="ADMIN">Admin (अधिकारी)</option>
            </select>
          </div>

          <button type="submit" disabled={loading} 
                  className="w-full bg-krishi-primary text-white font-bold py-3 rounded-lg hover:bg-krishi-dark transition disabled:opacity-50 mt-4">
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-krishi-primary font-bold hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
}