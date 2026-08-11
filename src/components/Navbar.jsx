import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../config/firebase';
import { logoutUser } from '../services/authService';
import { Leaf, LogOut, User, ShieldAlert } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  return (
    <nav className="bg-krishi-primary text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-2 hover:scale-105 transition-transform">
            <Leaf size={28} className="text-green-200" />
            <span className="font-extrabold text-xl tracking-wider">KrishiVibhag Mitra</span>
          </Link>
          
          {/* Navigation Links */}
          <div className="flex items-center space-x-4 md:space-x-6">
            <Link to="/dashboard" className="hover:text-green-200 transition font-medium hidden sm:block">Dashboard</Link>
            
            <Link to="/profile" className="hover:text-green-200 transition flex items-center font-medium">
              <User size={18} className="mr-1"/> <span className="hidden sm:block">Profile</span>
            </Link>
            
            {/* 🛑 NEW: Dedicated Admin Button */}
            <Link to="/admin-dashboard" className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg transition flex items-center font-bold text-sm shadow-sm border border-red-400">
              <ShieldAlert size={16} className="mr-1"/> Admin Panel
            </Link>

            {/* Logout Button */}
            <button onClick={handleLogout} className="flex items-center space-x-1 bg-white text-krishi-primary px-4 py-2 rounded-lg font-bold hover:bg-green-50 transition shadow-sm">
              <LogOut size={18} />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}