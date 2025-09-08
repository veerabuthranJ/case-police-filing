// Firebase configuration
const firebaseConfig = {
    apiKey: "your-api-key-here",
    authDomain: "case-filing-system.firebaseapp.com",
    databaseURL: "https://case-filing-system-default-rtdb.firebaseio.com",
    projectId: "case-filing-system",
    storageBucket: "case-filing-system.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id-here"
};

// Initialize Firebase
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, set, get, onValue } from 'firebase/database';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const storage = getStorage(app);

// Firebase helper functions
window.firebaseDB = {
    // Save user data
    saveUser: async (userData) => {
        try {
            const userRef = ref(database, 'users/' + userData.phone);
            await set(userRef, userData);
            return true;
        } catch (error) {
            console.error('Error saving user:', error);
            return false;
        }
    },

    // Save case data
    saveCase: async (caseData) => {
        try {
            const caseRef = ref(database, 'cases');
            const newCaseRef = push(caseRef);
            await set(newCaseRef, caseData);
            return newCaseRef.key;
        } catch (error) {
            console.error('Error saving case:', error);
            return null;
        }
    },

    // Save emergency data
    saveEmergency: async (emergencyData) => {
        try {
            const emergencyRef = ref(database, 'emergencies');
            const newEmergencyRef = push(emergencyRef);
            await set(newEmergencyRef, emergencyData);
            return newEmergencyRef.key;
        } catch (error) {
            console.error('Error saving emergency:', error);
            return null;
        }
    },

    // Get all cases
    getCases: async () => {
        try {
            const casesRef = ref(database, 'cases');
            const snapshot = await get(casesRef);
            return snapshot.exists() ? Object.values(snapshot.val()) : [];
        } catch (error) {
            console.error('Error getting cases:', error);
            return [];
        }
    },

    // Get all emergencies
    getEmergencies: async () => {
        try {
            const emergenciesRef = ref(database, 'emergencies');
            const snapshot = await get(emergenciesRef);
            return snapshot.exists() ? Object.values(snapshot.val()) : [];
        } catch (error) {
            console.error('Error getting emergencies:', error);
            return [];
        }
    },

    // Upload file to Firebase Storage
    uploadFile: async (file, path) => {
        try {
            const fileRef = storageRef(storage, path);
            const snapshot = await uploadBytes(fileRef, file);
            const downloadURL = await getDownloadURL(snapshot.ref);
            return downloadURL;
        } catch (error) {
            console.error('Error uploading file:', error);
            return null;
        }
    },

    // Listen for real-time updates
    listenToCases: (callback) => {
        const casesRef = ref(database, 'cases');
        onValue(casesRef, (snapshot) => {
            const cases = snapshot.exists() ? Object.values(snapshot.val()) : [];
            callback(cases);
        });
    },

    listenToEmergencies: (callback) => {
        const emergenciesRef = ref(database, 'emergencies');
        onValue(emergenciesRef, (snapshot) => {
            const emergencies = snapshot.exists() ? Object.values(snapshot.val()) : [];
            callback(emergencies);
        });
    }
};