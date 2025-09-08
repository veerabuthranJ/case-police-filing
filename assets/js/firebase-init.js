// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBvOkBwNzEgDUXAcg0oAFwBmmfzg6BA_Ug",
    authDomain: "case-filing-system-12345.firebaseapp.com",
    databaseURL: "https://case-filing-system-12345-default-rtdb.firebaseio.com",
    projectId: "case-filing-system-12345",
    storageBucket: "case-filing-system-12345.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef123456789"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const storage = firebase.storage();

// Firebase helper functions
window.firebaseDB = {
    // Save user data
    saveUser: async (userData) => {
        try {
            await database.ref('users/' + userData.phone).set(userData);
            return true;
        } catch (error) {
            console.error('Error saving user:', error);
            return false;
        }
    },

    // Save case data
    saveCase: async (caseData) => {
        try {
            const newCaseRef = database.ref('cases').push();
            await newCaseRef.set(caseData);
            return newCaseRef.key;
        } catch (error) {
            console.error('Error saving case:', error);
            return null;
        }
    },

    // Save emergency data
    saveEmergency: async (emergencyData) => {
        try {
            const newEmergencyRef = database.ref('emergencies').push();
            await newEmergencyRef.set(emergencyData);
            return newEmergencyRef.key;
        } catch (error) {
            console.error('Error saving emergency:', error);
            return null;
        }
    },

    // Get all cases
    getCases: async () => {
        try {
            const snapshot = await database.ref('cases').once('value');
            const cases = [];
            snapshot.forEach(child => {
                cases.push({ ...child.val(), firebaseKey: child.key });
            });
            return cases;
        } catch (error) {
            console.error('Error getting cases:', error);
            return [];
        }
    },

    // Get all emergencies
    getEmergencies: async () => {
        try {
            const snapshot = await database.ref('emergencies').once('value');
            const emergencies = [];
            snapshot.forEach(child => {
                emergencies.push({ ...child.val(), firebaseKey: child.key });
            });
            return emergencies;
        } catch (error) {
            console.error('Error getting emergencies:', error);
            return [];
        }
    },

    // Update case status
    updateCaseStatus: async (firebaseKey, status, assignedOfficer = null) => {
        try {
            const updates = { status };
            if (assignedOfficer) updates.assignedOfficer = assignedOfficer;
            await database.ref('cases/' + firebaseKey).update(updates);
            return true;
        } catch (error) {
            console.error('Error updating case:', error);
            return false;
        }
    },

    // Update emergency status
    updateEmergencyStatus: async (firebaseKey, status, assignedOfficer = null) => {
        try {
            const updates = { status };
            if (assignedOfficer) updates.assignedOfficer = assignedOfficer;
            await database.ref('emergencies/' + firebaseKey).update(updates);
            return true;
        } catch (error) {
            console.error('Error updating emergency:', error);
            return false;
        }
    },

    // Upload file to Firebase Storage
    uploadFile: async (file, path) => {
        try {
            const fileRef = storage.ref(path);
            const snapshot = await fileRef.put(file);
            const downloadURL = await snapshot.ref.getDownloadURL();
            return downloadURL;
        } catch (error) {
            console.error('Error uploading file:', error);
            return null;
        }
    },

    // Listen for real-time updates
    listenToCases: (callback) => {
        database.ref('cases').on('value', (snapshot) => {
            const cases = [];
            snapshot.forEach(child => {
                cases.push({ ...child.val(), firebaseKey: child.key });
            });
            callback(cases);
        });
    },

    listenToEmergencies: (callback) => {
        database.ref('emergencies').on('value', (snapshot) => {
            const emergencies = [];
            snapshot.forEach(child => {
                emergencies.push({ ...child.val(), firebaseKey: child.key });
            });
            callback(emergencies);
        });
    }
};