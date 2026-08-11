import { auth, storage } from '../config/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// CHANGED: Matches your Flask terminal exactly
const API_URL = 'http://127.0.0.1:5000/api'; 

export const getProfile = async () => {
    try {
        const token = await auth.currentUser?.getIdToken();
        
        // 🛑 FAILSAFE: 2-second speed limit
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        const response = await fetch(`${API_URL}/profile`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` },
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        return await response.json();
    } catch (error) {
        console.error("Profile Fetch Error (Bypassing...):", error);
        return { success: false, message: "Backend offline" };
    }
};

export const updateProfile = async (profileData) => {
    try {
        const token = await auth.currentUser?.getIdToken();
        
        // 🛑 FAILSAFE: 3-second speed limit for saving
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        const response = await fetch(`${API_URL}/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData),
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        return await response.json();
    } catch (error) {
        console.error("Profile Save Error:", error);
        return { success: false, message: "Backend is unresponsive. Could not save." };
    }
};

export const uploadProfileImage = async (file) => {
    if (!auth.currentUser) throw new Error("User not authenticated");
    
    // Create a reference in Firebase Storage: profile_images/{uid}
    const imageRef = ref(storage, `profile_images/${auth.currentUser.uid}`);
    
    // Upload the file directly to Firebase (This doesn't need Flask, so it won't freeze!)
    await uploadBytes(imageRef, file);
    
    // Get the public URL
    const url = await getDownloadURL(imageRef);
    return url;
};