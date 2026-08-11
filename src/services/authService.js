import { auth } from '../config/firebase';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    sendPasswordResetEmail,
    updateProfile
} from 'firebase/auth';

const API_URL = 'http://127.0.0.1:5000/api';

// Sync user data to Flask Backend with a STRICT 2-SECOND TIMEOUT
const syncUserWithBackend = async (user, name, role) => {
    try {
        const token = await user.getIdToken();
        
        // Create an Abort Controller to kill the request if it takes too long
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 seconds maximum!

        const response = await fetch(`${API_URL}/auth/sync`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name, role }),
            signal: controller.signal // Attach the timeout controller
        });
        
        clearTimeout(timeoutId); // Request finished in time, clear timeout
        
        if (!response.ok) {
            console.warn("Backend returned an error, but Firebase logged in.");
        }
        return await response.json();
    } catch (error) {
        console.error("Backend Sync Timeout/Error (Bypassing...):", error);
        // FORCE SUCCESS: Let the user into the dashboard anyway!
        return { success: true }; 
    }
};

export const registerUser = async (name, email, password, role) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        await syncUserWithBackend(userCredential.user, name, role);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Registration Error:", error);
        return { success: false, error: error.message };
    }
};

export const loginUser = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        // Tell backend we logged in, but if it's slow, bypass it!
        await syncUserWithBackend(userCredential.user, null, null);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Login Error:", error);
        return { success: false, error: error.message };
    }
};

export const logoutUser = async () => {
    await signOut(auth);
};

export const resetPassword = async (email) => {
    try {
        await sendPasswordResetEmail(auth, email);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};