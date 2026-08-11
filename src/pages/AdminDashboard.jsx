import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { auth } from '../config/firebase';
import { Users, Bug, Activity, Server, ShieldCheck } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total_users: 0,
    total_scans: 0,
    active_queries: 0,
    system_health: 'Checking...'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    
    const fetchStats = async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        const response = await fetch('http://127.0.0.1:5000/api/admin/stats', {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        if (data.success && isMounted) {
          setStats(data.data);
        } else if (isMounted) {
          setError(data.message);
        }
      } catch (err) {
        if (isMounted) setError('Failed to connect to the Admin Server.');
      }
      if (isMounted) setLoading(false);
    };

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) fetchStats();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-900 text-white">
         <Activity size={48} className="text-blue-500 animate-spin mb-4" />
         <div className="font-bold text-xl">Loading Admin Subsystems...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-900 rounded-2xl shadow-md p-6 mb-8 border-l-4 border-blue-500 flex justify-between items-center text-white">
          <div>
            <h1 className="text-2xl font-bold flex items-center">
              <ShieldCheck className="mr-2 text-blue-400" /> Government Admin Terminal
            </h1>
            <p className="text-gray-400 mt-1">Platform overview and real-time agricultural analytics.</p>
          </div>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-8 font-bold">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Stat Card 1 */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-500">Total Farmers</h3>
              <div className="bg-blue-100 p-3 rounded-lg text-blue-600"><Users size={24} /></div>
            </div>
            <p className="text-4xl font-extrabold text-gray-800">{stats.total_users}</p>
          </div>

          {/* Stat Card 2 */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-500">Disease Scans</h3>
              <div className="bg-red-100 p-3 rounded-lg text-red-600"><Bug size={24} /></div>
            </div>
            <p className="text-4xl font-extrabold text-gray-800">{stats.total_scans}</p>
          </div>

          {/* Stat Card 3 */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-500">API Queries</h3>
              <div className="bg-purple-100 p-3 rounded-lg text-purple-600"><Activity size={24} /></div>
            </div>
            <p className="text-4xl font-extrabold text-gray-800">{stats.active_queries}</p>
          </div>

          {/* Stat Card 4 */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-500">Server Health</h3>
              <div className="bg-green-100 p-3 rounded-lg text-green-600"><Server size={24} /></div>
            </div>
            <p className="text-xl font-extrabold text-gray-800 mt-2">{stats.system_health}</p>
          </div>

        </div>
      </div>
    </div>
  );
}