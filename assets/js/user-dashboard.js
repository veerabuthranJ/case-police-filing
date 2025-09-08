let currentUser = null;
let emergencyActive = false;
let trackingInterval = null;

// Initialize dashboard
window.addEventListener('load', function() {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
        window.location.href = 'index.html';
        return;
    }
    
    currentUser = JSON.parse(userData);
    document.getElementById('userNameDisplay').textContent = currentUser.name;
    
    // Initialize location dropdowns
    initializeLocationDropdowns();
    
    loadUserCases();
    
    // Auto-refresh cases every 30 seconds
    setInterval(loadUserCases, 30000);
});

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function triggerEmergency() {
    if (emergencyActive) {
        alert('Emergency request already active');
        return;
    }
    
    const emergency = {
        id: 'EMG' + Date.now(),
        userId: currentUser.phone,
        userName: currentUser.name,
        location: currentUser.location,
        timestamp: new Date().toISOString(),
        status: 'pending',
        type: 'emergency'
    };
    
    // Store emergency in localStorage
    let emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    emergencies.push(emergency);
    localStorage.setItem('emergencies', JSON.stringify(emergencies));
    
    // Redirect to emergency tracking page
    window.location.href = 'emergency-tracking.html';
}

function checkOfficerAssignment() {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const myEmergency = emergencies.find(e => e.userId === currentUser.phone && e.status === 'assigned');
    
    if (myEmergency && myEmergency.assignedOfficer) {
        document.getElementById('officerName').textContent = myEmergency.assignedOfficer.name;
        document.getElementById('officerTracking').classList.remove('hidden');
        
        // Simulate officer location updates
        updateOfficerLocation(myEmergency.assignedOfficer);
        clearInterval(trackingInterval);
    }
}

let map, userMarker, officerMarker, directionsService, directionsRenderer;
let officerPosition;

function updateOfficerLocation(officer) {
    const mapDiv = document.getElementById('map');
    const userLat = currentUser.location.latitude;
    const userLng = currentUser.location.longitude;
    
    // Police station location (system location)
    const policeStationLat = 13.0827;
    const policeStationLng = 80.2707;
    
    // Calculate distance and estimated time
    const distance = calculateDistance(userLat, userLng, policeStationLat, policeStationLng);
    const estimatedTime = Math.round(distance * 2);
    
    mapDiv.innerHTML = `
        <div style="padding: 15px; background: white; border-radius: 10px; margin-bottom: 15px;">
            <h4>Officer ${officer.name} is en route</h4>
            <p><strong>Distance:</strong> ${distance.toFixed(1)} km | <strong>ETA:</strong> ${estimatedTime} minutes</p>
        </div>
        <div id="googleMap" style="width: 100%; height: 400px; border-radius: 10px;"></div>
    `;
    
    // Initialize Google Map
    initializeGoogleMap(userLat, userLng, policeStationLat, policeStationLng);
}

function initializeGoogleMap(userLat, userLng, policeStationLat, policeStationLng) {
    const userLocation = { lat: userLat, lng: userLng };
    const policeStation = { lat: policeStationLat, lng: policeStationLng };
    
    // Initialize map centered between user and police station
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
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="15" cy="15" r="12" fill="#e74c3c" stroke="white" stroke-width="3"/>
                    <text x="15" y="20" text-anchor="middle" fill="white" font-size="16">📍</text>
                </svg>
            `),
            scaledSize: new google.maps.Size(30, 30)
        }
    });
    
    // Officer marker (green) - starts at police station
    officerPosition = policeStation;
    officerMarker = new google.maps.Marker({
        position: officerPosition,
        map: map,
        title: 'Police Officer',
        icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="15" cy="15" r="12" fill="#27ae60" stroke="white" stroke-width="3"/>
                    <text x="15" y="20" text-anchor="middle" fill="white" font-size="14">🚔</text>
                </svg>
            `),
            scaledSize: new google.maps.Size(30, 30)
        }
    });
    
    // Directions service for route
    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#4facfe',
            strokeWeight: 4
        }
    });
    directionsRenderer.setMap(map);
    
    // Calculate and display route
    calculateRoute(policeStation, userLocation);
    
    // Start officer movement simulation
    simulateOfficerMovementOnMap(policeStation, userLocation);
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

function simulateOfficerMovementOnMap(start, end) {
    let step = 0;
    const totalSteps = 100;
    
    const moveInterval = setInterval(() => {
        step += 1;
        const progress = step / totalSteps;
        
        // Interpolate position between start and end
        const lat = start.lat + (end.lat - start.lat) * progress;
        const lng = start.lng + (end.lng - start.lng) * progress;
        
        officerPosition = { lat, lng };
        officerMarker.setPosition(officerPosition);
        
        if (step >= totalSteps) {
            clearInterval(moveInterval);
            alert('🚔 Officer has arrived at your location!');
        }
    }, 2000); // Move every 2 seconds
}

function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}



function showCaseForm() {
    document.getElementById('caseForm').classList.remove('hidden');
}

document.getElementById('newCaseForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const caseData = {
        id: 'CASE' + Date.now(),
        userId: currentUser.phone,
        userName: document.getElementById('caseName').value,
        address: document.getElementById('caseAddress').value,
        state: document.getElementById('caseState').value,
        district: document.getElementById('caseDistrict').value,
        area: document.getElementById('caseArea').value,
        pincode: document.getElementById('casePincode').value,
        location: currentUser.location,
        idType: document.getElementById('idType').value,
        timestamp: new Date().toISOString(),
        status: 'pending',
        type: 'regular'
    };
    
    // Store case
    let cases = JSON.parse(localStorage.getItem('cases') || '[]');
    cases.push(caseData);
    localStorage.setItem('cases', JSON.stringify(cases));
    
    alert('Case submitted successfully! Case ID: ' + caseData.id);
    document.getElementById('caseForm').classList.add('hidden');
    e.target.reset();
    loadUserCases();
});

let currentFilter = 'all';

function loadUserCases() {
    const cases = JSON.parse(localStorage.getItem('cases') || '[]');
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    
    const userCases = [...cases, ...emergencies].filter(c => c.userId === currentUser.phone);
    
    displayCases(userCases);
}

function displayCases(cases) {
    const casesList = document.getElementById('casesList');
    
    if (cases.length === 0) {
        casesList.innerHTML = `
            <div class="no-cases">
                <div class="no-cases-icon">📋</div>
                <h4>No cases found</h4>
                <p>You haven't filed any cases yet.</p>
            </div>
        `;
        return;
    }
    
    casesList.innerHTML = cases.map(c => {
        const statusColor = getStatusColor(c.status);
        const statusIcon = getStatusIcon(c.status);
        const timeAgo = getTimeAgo(c.timestamp);
        
        return `
            <div class="case-card status-${c.status}">
                <div class="case-header">
                    <div class="case-type">
                        ${c.type === 'emergency' ? '🚨' : '📝'}
                        <span>${c.type === 'emergency' ? 'Emergency' : 'Case'}</span>
                    </div>
                    <div class="case-status" style="background: ${statusColor}">
                        ${statusIcon} ${c.status.toUpperCase()}
                    </div>
                </div>
                
                <div class="case-body">
                    <h4 class="case-id">${c.id}</h4>
                    <div class="case-details">
                        <div class="detail-item">
                            <span class="detail-label">📅 Filed:</span>
                            <span class="detail-value">${timeAgo}</span>
                        </div>
                        ${c.assignedOfficer ? `
                            <div class="detail-item">
                                <span class="detail-label">👮 Officer:</span>
                                <span class="detail-value">${c.assignedOfficer.name}</span>
                            </div>
                        ` : ''}
                        ${c.type !== 'emergency' && c.address ? `
                            <div class="detail-item">
                                <span class="detail-label">📍 Location:</span>
                                <span class="detail-value">${c.address.substring(0, 50)}...</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="case-actions">
                    ${c.type === 'emergency' && c.status === 'assigned' ? `
                        <button class="action-btn track-btn" onclick="trackEmergency('${c.id}')">
                            📍 Track Officer
                        </button>
                    ` : ''}
                    <button class="action-btn details-btn" onclick="viewCaseDetails('${c.id}')">
                        👁️ View Details
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function getStatusColor(status) {
    const colors = {
        'pending': '#f39c12',
        'investigation': '#3498db',
        'assigned': '#3498db',
        'solved': '#27ae60',
        'closed': '#95a5a6'
    };
    return colors[status] || '#95a5a6';
}

function getStatusIcon(status) {
    const icons = {
        'pending': '⏳',
        'investigation': '🔍',
        'assigned': '👮',
        'solved': '✅',
        'closed': '📁'
    };
    return icons[status] || '📋';
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const caseTime = new Date(timestamp);
    const diffMs = now - caseTime;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
}

function filterCases(status) {
    currentFilter = status;
    
    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Filter and display cases
    const cases = JSON.parse(localStorage.getItem('cases') || '[]');
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    let userCases = [...cases, ...emergencies].filter(c => c.userId === currentUser.phone);
    
    if (status !== 'all') {
        userCases = userCases.filter(c => c.status === status);
    }
    
    displayCases(userCases);
}

function refreshCases() {
    loadUserCases();
    // Show refresh animation
    const refreshBtn = document.querySelector('.refresh-btn');
    refreshBtn.style.transform = 'rotate(360deg)';
    setTimeout(() => {
        refreshBtn.style.transform = 'rotate(0deg)';
    }, 500);
}

function trackEmergency(caseId) {
    window.location.href = 'emergency-tracking.html';
}

function viewCaseDetails(caseId) {
    const cases = JSON.parse(localStorage.getItem('cases') || '[]');
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const allCases = [...cases, ...emergencies];
    const caseData = allCases.find(c => c.id === caseId);
    
    if (caseData) {
        let details = `Case ID: ${caseData.id}\n`;
        details += `Type: ${caseData.type === 'emergency' ? 'Emergency' : 'Regular Case'}\n`;
        details += `Status: ${caseData.status.toUpperCase()}\n`;
        details += `Filed: ${new Date(caseData.timestamp).toLocaleString()}\n`;
        
        if (caseData.assignedOfficer) {
            details += `Assigned Officer: ${caseData.assignedOfficer.name}\n`;
        }
        
        if (caseData.address) {
            details += `Address: ${caseData.address}\n`;
        }
        
        alert(details);
    }
}