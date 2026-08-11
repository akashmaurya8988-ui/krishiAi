import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getProfile, updateProfile, uploadProfileImage } from '../services/profileService';
import { auth } from '../config/firebase';

export default function Profile() {
  const [profile, setProfile] = useState({
    name: '', phone: '', village: '', district: '', state: '',
    farmSize: '', soilType: '', primaryCrop: '', profileUrl: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    let isMounted = true;

    // 🛑 FAILSAFE: Force the profile to open after 1.5 seconds if the backend hangs!
    const emergencyUnlock = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 1500);

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
        if (user) {
            try {
              const res = await getProfile();
              if (isMounted && res && res.success && res.data) {
                setProfile((prev) => ({ ...prev, ...res.data }));
              }
            } catch (err) {
              console.error("Profile fetch error:", err);
              if (isMounted) {
                  setMessage({ type: 'error', text: 'Could not load past profile data. Backend may be offline.' });
              }
            }
        }
        
        // Turn off loading immediately when the fetch is done
        if (isMounted) {
            setLoading(false);
            clearTimeout(emergencyUnlock); // Cancel the failsafe
        }
    });
    
    return () => {
        isMounted = false;
        unsubscribe();
        clearTimeout(emergencyUnlock);
    };
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setMessage({ type: 'info', text: 'Uploading image...' });
    try {
      const url = await uploadProfileImage(file);
      setProfile({ ...profile, profileUrl: url });
      setMessage({ type: 'success', text: 'Image uploaded successfully! Please save profile.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to upload image.' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    
    try {
      const res = await updateProfile(profile);
      if (res && res.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: res?.message || 'Error saving profile' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'An error occurred while saving. Is the backend running?' });
    }
    setSaving(false);
  };

  if (loading) return (
      <div className="min-h-screen flex justify-center items-center bg-krishi-light font-bold text-xl text-krishi-dark">
          Loading Profile...
      </div>
  );

  return (
    <div className="min-h-screen bg-krishi-light">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 mt-8 bg-white rounded-xl shadow-md">
        <h2 className="text-2xl font-bold text-krishi-dark mb-6 border-b pb-2">Farmer Profile</h2>

        {message.text && (
          <div className={`p-4 mb-6 rounded-lg text-sm font-semibold ${message.type === 'success' ? 'bg-green-100 text-green-700' : message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Profile Picture Section */}
          <div className="flex items-center space-x-6 mb-8">
            <div className="h-24 w-24 bg-gray-200 rounded-full overflow-hidden border-2 border-krishi-primary">
              {profile.profileUrl ? (
                <img src={profile.profileUrl} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-gray-500 text-xs text-center p-2">No Image</div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
              <input type="file" accept="image/*" onChange={handleImageChange} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-krishi-light file:text-krishi-primary hover:file:bg-green-100 cursor-pointer" />
            </div>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
              <input type="text" name="name" value={profile.name || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
              <input type="tel" name="phone" value={profile.phone || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" placeholder="+91..." />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Village/City</label>
              <input type="text" name="village" value={profile.village || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">District</label>
              <input type="text" name="district" value={profile.district || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">State</label>
              <input type="text" name="state" value={profile.state || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Farm Size (in Acres)</label>
              <input type="number" step="0.1" name="farmSize" value={profile.farmSize || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Soil Type</label>
              <select name="soilType" value={profile.soilType || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary">
                <option value="">Select Soil Type...</option>
                <option value="Alluvial">Alluvial (जलोढ़)</option>
                <option value="Black">Black (काली)</option>
                <option value="Red">Red (लाल)</option>
                <option value="Laterite">Laterite (लेटराइट)</option>
                <option value="Desert">Desert (मरुस्थलीय)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Primary Crop</label>
              <input type="text" name="primaryCrop" value={profile.primaryCrop || ''} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-krishi-primary" placeholder="e.g., Wheat, Rice" />
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button type="submit" disabled={saving} className="bg-krishi-primary text-white font-bold py-2 px-8 rounded-lg hover:bg-krishi-dark transition disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}