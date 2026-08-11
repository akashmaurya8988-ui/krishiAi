import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, resetPassword } from '../services/authService';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    // 🛑 FAILSAFE: If login takes longer than 5 seconds, force it to stop loading!
    const emergencyUnlock = setTimeout(() => {
      setLoading(false);
      setError("Login is taking too long. The backend server might be unresponsive.");
    }, 5000);

    try {
      const res = await loginUser(email, password);
      
      clearTimeout(emergencyUnlock); // Cancel the failsafe because we got a response

      if (res.success) {
        setSuccessMsg('Login successful! Redirecting to Dashboard...');
        setTimeout(() => {
          navigate('/dashboard'); 
        }, 1500);
      } else {
        setError(res.error || "Invalid credentials.");
        setLoading(false);
      }
    } catch (err) {
      clearTimeout(emergencyUnlock);
      setError("An unexpected error occurred. Is the backend running?");
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if(!email) return setError("Please enter your email first to reset password.");
    const res = await resetPassword(email);
    if(res.success) alert("Password reset email sent! Check your inbox.");
    else setError(res.error);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-krishi-light p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-krishi-dark">Welcome Back</h1>
          <p className="text-gray-500 mt-2">Login to KrishiVibhag Mitra AI</p>
        </div>

        {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm font-semibold">{error}</div>}
        {successMsg && <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4 text-sm font-semibold border border-green-200">{successMsg}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
            <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} 
                   className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-krishi-primary" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
            <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} 
                   className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-krishi-primary" required />
          </div>
          
          <div className="flex justify-end">
            <button type="button" onClick={handleReset} className="text-sm text-krishi-primary hover:underline">Forgot Password?</button>
          </div>

          <button type="submit" disabled={loading} 
                  className="w-full bg-krishi-primary text-white font-bold py-3 rounded-lg hover:bg-krishi-dark transition disabled:opacity-50 mt-2">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-gray-600">
          Don't have an account? <Link to="/register" className="text-krishi-primary font-bold hover:underline">Register here</Link>
        </p>
      </div>
    </div>
  );
}