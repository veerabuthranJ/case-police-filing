let userLocation = null;

// Get user location on page load
window.addEventListener('load', function() {
    getCurrentLocation();
});

function getCurrentLocation() {
    const locationStatus = document.getElementById('locationStatus');
    
    if (navigator.geolocation) {
        locationStatus.innerHTML = '<p>Getting your location...</p>';
        
        navigator.geolocation.getCurrentPosition(
            function(position) {
                userLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                locationStatus.innerHTML = '<p class="location-success">✓ Location detected successfully</p>';
            },
            function(error) {
                locationStatus.innerHTML = '<p class="location-error">⚠ Location access denied. Please enable location services.</p>';
                console.error('Location error:', error);
            }
        );
    } else {
        locationStatus.innerHTML = '<p class="location-error">⚠ Geolocation not supported by this browser.</p>';
    }
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const userName = document.getElementById('userName').value;
    const phoneNumber = document.getElementById('phoneNumber').value;
    
    if (!userLocation) {
        alert('Please allow location access to continue');
        return;
    }
    
    // Validate phone number
    if (phoneNumber.length !== 10) {
        alert('Please enter a valid 10-digit phone number');
        return;
    }
    
    // Store user data temporarily
    currentUserData = {
        name: userName,
        phone: phoneNumber,
        location: userLocation,
        loginTime: new Date().toISOString()
    };
    
    // Send OTP using Firebase
    sendFirebaseOTP(phoneNumber);
});

document.getElementById('otpForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const enteredOTP = document.getElementById('otpInput').value;
    
    if (enteredOTP.length !== 6) {
        alert('Please enter a valid 6-digit OTP');
        return;
    }
    
    // Verify OTP using Firebase
    verifyFirebaseOTP(enteredOTP);
});

function resendOTP() {
    resendFirebaseOTP();
}