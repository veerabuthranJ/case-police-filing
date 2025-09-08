let currentUser = null;
let emergencyData = null;
let trackingInterval = null;
let officerPosition = { lat: 13.0827, lng: 80.2707 };
let userPosition = { lat: 13.0878, lng: 80.2785 };

// Google Maps variables
let map, userMarker, officerMarker, directionsService, directionsRenderer;

window.addEventListener('load', function() {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
        window.location.href = 'index.html';
        return;
    }
    
    currentUser = JSON.parse(userData);
    userPosition = currentUser.location;
    
    initializeEmergencyTracking();
    
    // Show waiting message on map
    document.getElementById('googleMap').innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f8f9fa; border-radius: 10px; color: #666; font-size: 18px;">
            <div style="text-align: center;">
                <div style="font-size: 48px; margin-bottom: 15px;">🕰️</div>
                <p>Waiting for police to assign an officer...</p>
                <p style="font-size: 14px; margin-top: 10px;">Your emergency request has been received</p>
            </div>
        </div>
    `;
});

function initializeGoogleMap() {
    const userLat = currentUser.location.latitude;
    const userLng = currentUser.location.longitude;
    const policeStationLat = 13.0827;
    const policeStationLng = 80.2707;
    
    const userLocation = { lat: userLat, lng: userLng };
    const policeStation = { lat: policeStationLat, lng: policeStationLng };
    
    // Center map between user and police station
    const centerLat = (userLat + policeStationLat) / 2;
    const centerLng = (userLng + policeStationLng) / 2;
    
    map = new google.maps.Map(document.getElementById('googleMap'), {
        zoom: 13,
        center: { lat: centerLat, lng: centerLng },
        mapTypeId: 'roadmap'
    });
    
    // User marker (red)
    userMarker = new google.maps.Marker({
        position: userLocation,
        map: map,
        title: 'Your Location',
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 12,
            fillColor: '#e74c3c',
            fillOpacity: 1,
            strokeColor: 'white',
            strokeWeight: 3
        }
    });
    
    // Officer marker (green)
    officerMarker = new google.maps.Marker({
        position: policeStation,
        map: map,
        title: 'Police Officer',
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 12,
            fillColor: '#27ae60',
            fillOpacity: 1,
            strokeColor: 'white',
            strokeWeight: 3
        }
    });
    
    // Directions service
    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#4facfe',
            strokeWeight: 4
        }
    });
    directionsRenderer.setMap(map);
    
    // Calculate route
    calculateRoute(policeStation, userLocation);
}

function calculateRoute(start, end) {
    directionsService.route({
        origin: start,
        destination: end,
        travelMode: google.maps.TravelMode.DRIVING
    }, (result, status) => {
        if (status === 'OK') {
            directionsRenderer.setDirections(result);
        }
    });
}

function initializeEmergencyTracking() {
    // Set emergency timestamp
    const now = new Date();
    document.getElementById('timeStamp').textContent = now.toLocaleString();
    
    // Check for officer assignment from police portal
    checkForOfficerAssignment();
    
    // Start checking for assignment every 5 seconds
    setInterval(checkForOfficerAssignment, 5000);
}

function checkForOfficerAssignment() {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const userEmergency = emergencies.find(e => e.userId === currentUser.phone && e.status !== 'completed');
    
    if (userEmergency && userEmergency.assignedOfficer && userEmergency.status === 'assigned') {
        // Officer has been assigned by police portal
        displayAssignedOfficer(userEmergency.assignedOfficer);
        
        // Initialize Google Map and start tracking
        if (!map) {
            initializeGoogleMap();
            startLiveTracking();
        }
    } else {
        // Still waiting for assignment
        document.getElementById('officerName').textContent = 'Waiting for police assignment...';
        document.getElementById('officerBadge').textContent = '-';
        document.getElementById('officerETA').textContent = 'Pending assignment';
        document.getElementById('officerDistance').textContent = '-';
    }
}

function displayAssignedOfficer(officer) {
    document.getElementById('officerName').textContent = officer.name;
    document.getElementById('officerBadge').textContent = officer.badge || 'P00' + officer.id;
    
    // Update status indicator
    const statusSpan = document.querySelector('.status-indicator span');
    statusSpan.textContent = 'Officer En Route';
    
    const pulseDot = document.querySelector('.pulse-dot');
    pulseDot.style.backgroundColor = '#27ae60';
    
    // Update header message
    const helpMessage = document.querySelector('.emergency-status h2');
    helpMessage.textContent = `Officer ${officer.name} is on the way!`;
}

function startLiveTracking() {
    trackingInterval = setInterval(() => {
        // Simulate officer moving towards user
        const deltaLat = (userPosition.latitude - officerPosition.lat) * 0.05;
        const deltaLng = (userPosition.longitude - officerPosition.lng) * 0.05;
        
        officerPosition.lat += deltaLat;
        officerPosition.lng += deltaLng;
        
        // Update Google Maps marker
        if (officerMarker) {
            officerMarker.setPosition({ lat: officerPosition.lat, lng: officerPosition.lng });
        }
        
        updateDistanceAndETA();
        
        // Stop when officer reaches user
        const distance = calculateDistance(
            officerPosition.lat, officerPosition.lng,
            userPosition.latitude, userPosition.longitude
        );
        
        if (distance < 0.1) {
            clearInterval(trackingInterval);
            showArrivalNotification();
        }
    }, 2000);
}

function updateUserMarker() {
    const userMarker = document.getElementById('userMarker');
    userMarker.style.left = '30%';
    userMarker.style.top = '60%';
}

function updateOfficerMarker() {
    const officerMarker = document.getElementById('officerMarker');
    
    // Calculate relative position (simplified for demo)
    const progress = 1 - (calculateDistance(
        officerPosition.lat, officerPosition.lng,
        userPosition.latitude, userPosition.longitude
    ) / 2);
    
    const leftPos = 20 + (progress * 10);
    const topPos = 80 - (progress * 20);
    
    officerMarker.style.left = leftPos + '%';
    officerMarker.style.top = topPos + '%';
    officerMarker.style.display = 'block';
}

function updateRouteLine() {
    const routeLine = document.getElementById('routeLine');
    // Simple line animation (in real app, would use proper mapping)
    routeLine.style.display = 'block';
}

function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

function updateDistanceAndETA() {
    const distance = calculateDistance(
        officerPosition.lat, officerPosition.lng,
        userPosition.latitude, userPosition.longitude
    );
    
    const distanceKm = distance.toFixed(1);
    const etaMinutes = Math.max(1, Math.round(distance * 3)); // Assume 20 km/h average speed
    
    document.getElementById('officerDistance').textContent = distanceKm + ' km';
    document.getElementById('officerETA').textContent = etaMinutes + ' minutes';
}

function showArrivalNotification() {
    alert('🚔 Officer has arrived at your location!');
    document.getElementById('officerETA').textContent = 'Arrived';
    document.getElementById('officerDistance').textContent = '0 km';
    
    // Change status indicator
    const statusIndicator = document.querySelector('.status-indicator span');
    statusIndicator.textContent = 'Officer Arrived';
    
    const pulseDot = document.querySelector('.pulse-dot');
    pulseDot.style.backgroundColor = '#27ae60';
}

function callOfficer() {
    const officerName = document.getElementById('officerName').textContent;
    if (officerName === 'Searching for available officer...') {
        alert('Officer not yet assigned. Please wait...');
        return;
    }
    
    // Direct call to emergency number
    const emergencyNumber = '+919894617928';
    window.location.href = `tel:${emergencyNumber}`;
}

function cancelEmergency() {
    if (confirm('Are you sure you want to cancel the emergency request?')) {
        clearInterval(trackingInterval);
        
        // Remove emergency from storage
        let emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
        emergencies = emergencies.filter(e => e.userId !== currentUser.phone || e.status === 'completed');
        localStorage.setItem('emergencies', JSON.stringify(emergencies));
        
        alert('Emergency request cancelled.');
        window.location.href = 'dashboard.html';
    }
}

function goBack() {
    window.location.href = 'dashboard.html';
}