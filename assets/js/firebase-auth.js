// Firebase configuration for authentication
const firebaseConfig = {
    apiKey: "AIzaSyBRWXD6Y2F73XlyRyPa243bZQ_HKY_ManQ",
    authDomain: "sihproject-45502.firebaseapp.com",
    projectId: "sihproject-45502",
    storageBucket: "sihproject-45502.firebasestorage.app",
    messagingSenderId: "964495334210",
    appId: "1:964495334210:web:6180d85f45441f8f3c86db"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// Global variables
let confirmationResult = null;
let currentUserData = null;

// Initialize reCAPTCHA
window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
    'size': 'invisible',
    'callback': (response) => {
        console.log('reCAPTCHA solved');
    }
});

// Send OTP using Firebase
function sendFirebaseOTP(phoneNumber) {
    const fullPhoneNumber = '+91' + phoneNumber;
    
    auth.signInWithPhoneNumber(fullPhoneNumber, window.recaptchaVerifier)
        .then((result) => {
            confirmationResult = result;
            console.log('OTP sent successfully');
            
            // Show OTP form
            document.getElementById('loginForm').classList.add('hidden');
            document.getElementById('otpForm').classList.remove('hidden');
            document.getElementById('otpPhoneDisplay').textContent = phoneNumber;
        })
        .catch((error) => {
            console.error('Error sending OTP:', error);
            alert('Error sending OTP: ' + error.message);
            
            // Reset reCAPTCHA
            window.recaptchaVerifier.render().then((widgetId) => {
                grecaptcha.reset(widgetId);
            });
        });
}

// Verify OTP using Firebase
function verifyFirebaseOTP(otpCode) {
    if (!confirmationResult) {
        alert('Please request OTP first');
        return;
    }
    
    confirmationResult.confirm(otpCode)
        .then((result) => {
            // User signed in successfully
            const user = result.user;
            console.log('User authenticated:', user.uid);
            
            // Store user data and redirect
            localStorage.setItem('currentUser', JSON.stringify(currentUserData));
            window.location.href = 'dashboard.html';
        })
        .catch((error) => {
            console.error('Error verifying OTP:', error);
            alert('Invalid OTP. Please try again.');
            document.getElementById('otpInput').value = '';
        });
}

// Resend OTP
function resendFirebaseOTP() {
    if (currentUserData) {
        sendFirebaseOTP(currentUserData.phone);
    }
}