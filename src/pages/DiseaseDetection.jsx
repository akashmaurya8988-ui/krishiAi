import { useState } from 'react';
import Navbar from '../components/Navbar';
import { auth, storage } from '../config/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Bug, Upload, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function DiseaseDetection() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const db = getFirestore(); // Initialize Firestore for saving history

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError('');
    }
  };

  const handleScan = async () => {
    if (!selectedImage) return setError("Please upload an image first.");
    
    setLoading(true);
    setError('');
    
    try {
      const token = await auth.currentUser?.getIdToken();
      
      // 1. Prepare Multipart Form Data
      const formData = new FormData();
      formData.append('image', selectedImage);

      // 2. Send to Flask CNN Model
      const response = await fetch('http://127.0.0.1:5000/api/disease/predict', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }, // Note: Do NOT set Content-Type for FormData
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setResult(data.data);
        await saveHistory(data.data, selectedImage);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Failed to connect to AI server. Is Flask running?");
    }
    setLoading(false);
  };

  // Save the result to Firebase so Admin and Farmer can track it
  const saveHistory = async (predictionData, file) => {
    try {
      const uid = auth.currentUser.uid;
      
      // Upload image to Firebase Storage
      const imageRef = ref(storage, `disease_images/${uid}/${Date.now()}_${file.name}`);
      await uploadBytes(imageRef, file);
      const imageUrl = await getDownloadURL(imageRef);

      // Save record to Firestore
      await addDoc(collection(db, 'disease_predictions'), {
        userId: uid,
        imageUrl: imageUrl,
        disease: predictionData.disease,
        confidence: predictionData.confidence,
        recommendation: predictionData.recommendation,
        createdAt: serverTimestamp()
      });
    } catch (e) {
      console.warn("Could not save to history, but prediction succeeded.");
    }
  };

  return (
    <div className="min-h-screen bg-krishi-light">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6 mt-8">
        <div className="bg-white rounded-2xl shadow-md p-8">
          <div className="flex items-center mb-6 border-b pb-4">
            <div className="bg-red-100 p-3 rounded-full text-red-700 mr-4">
              <Bug size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Crop Disease Detection</h2>
              <p className="text-gray-500">Upload a picture of a leaf to instantly identify diseases using Computer Vision.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upload Section */}
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 relative">
              {preview ? (
                <div className="w-full relative">
                  <img src={preview} alt="Crop Preview" className="w-full h-64 object-cover rounded-lg shadow-sm" />
                  <button onClick={() => {setPreview(''); setSelectedImage(null); setResult(null);}} 
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 text-xs font-bold hover:bg-red-600">
                    X
                  </button>
                </div>
              ) : (
                <div className="text-center py-10">
                  <Upload size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 font-medium">Drag & drop or click to upload</p>
                  <p className="text-gray-400 text-sm mt-1">Supports JPG, PNG (Max 5MB)</p>
                </div>
              )}
              
              <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              
              <button onClick={handleScan} disabled={!selectedImage || loading} 
                      className="w-full mt-6 bg-krishi-primary text-white font-bold py-3 rounded-lg hover:bg-krishi-dark transition disabled:opacity-50 flex justify-center items-center">
                {loading ? 'Analyzing with AI...' : 'Scan Image'}
              </button>
            </div>

            {/* Results Section */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              {error && <div className="text-red-500 font-bold mb-4 bg-red-100 p-3 rounded-lg">{error}</div>}
              
              {!result && !error && (
                <div className="h-full flex flex-col justify-center items-center text-gray-400">
                  <ShieldCheck size={64} className="mb-4 opacity-50" />
                  <p>Upload an image to see the AI diagnosis.</p>
                </div>
              )}

              {result && (
                <div className="animate-fade-in">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 border-b pb-2">AI Diagnosis Report</h3>
                  
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 uppercase font-bold">Detected Condition</p>
                    <p className={`text-2xl font-extrabold ${result.disease.includes('Healthy') ? 'text-green-600' : 'text-red-600'}`}>
                      {result.disease}
                    </p>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm text-gray-500 font-bold mb-1">Confidence Score</p>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className={`h-3 rounded-full ${result.confidence > 80 ? 'bg-green-500' : 'bg-yellow-500'}`} style={{width: `${result.confidence}%`}}></div>
                    </div>
                    <p className="text-right text-xs font-bold mt-1 text-gray-600">{result.confidence}%</p>
                  </div>

                  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-4">
                    <p className="text-sm font-bold text-gray-700 mb-2">Recommended Action:</p>
                    <p className="text-gray-600 text-sm">{result.recommendation}</p>
                  </div>

                  <div className="flex items-start bg-yellow-50 p-3 rounded-lg text-left border border-yellow-200">
                    <AlertTriangle size={20} className="text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-yellow-800">
                      <strong>AI Disclaimer:</strong> This diagnosis is generated by an AI computer vision model. Do not use harmful chemicals without consulting a certified agronomist.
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