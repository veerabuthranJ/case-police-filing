let currentTab = 'dashboard';
let officers = [
    { id: 1, name: 'Officer Smith', location: { latitude: 13.0827, longitude: 80.2707 }, available: true },
    { id: 2, name: 'Officer Johnson', location: { latitude: 13.0878, longitude: 80.2785 }, available: true },
    { id: 3, name: 'Officer Brown', location: { latitude: 13.0732, longitude: 80.2609 }, available: true }
];

window.addEventListener('load', function() {
    loadDashboard();
    loadEmergencyCases();
    loadAllCases();
    generateAnalytics();
    loadLiveTracking();
});

function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    
    currentTab = tabName;
}

function loadDashboard() {
    const cases = JSON.parse(localStorage.getItem('cases') || '[]');
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    
    const totalCases = cases.length + emergencies.length;
    const pendingCases = [...cases, ...emergencies].filter(c => c.status === 'pending').length;
    const emergencyCases = emergencies.length;
    
    document.getElementById('totalCases').textContent = totalCases;
    document.getElementById('pendingCases').textContent = pendingCases;
    document.getElementById('emergencyCases').textContent = emergencyCases;
}

function loadEmergencyCases() {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const emergencyList = document.getElementById('emergencyList');
    
    if (emergencies.length === 0) {
        emergencyList.innerHTML = '<p>No emergency cases</p>';
        return;
    }
    
    emergencyList.innerHTML = emergencies.map(emergency => `
        <div class="case-item status-${emergency.status}">
            <h4>🚨 Emergency - ${emergency.id}</h4>
            <p><strong>User:</strong> ${emergency.userName}</p>
            <p><strong>Phone:</strong> ${emergency.userId}</p>
            <p><strong>Location:</strong> ${emergency.location.latitude.toFixed(4)}, ${emergency.location.longitude.toFixed(4)}</p>
            <p><strong>Time:</strong> ${new Date(emergency.timestamp).toLocaleString()}</p>
            <p><strong>Status:</strong> ${emergency.status.toUpperCase()}</p>
            ${emergency.status === 'pending' ? `
                <div class="case-actions">
                    <button class="accept-btn" onclick="acceptEmergency('${emergency.id}')">Accept Emergency</button>
                </div>
            ` : emergency.assignedOfficer ? `
                <p><strong>Assigned Officer:</strong> ${emergency.assignedOfficer.name}</p>
            ` : ''}
        </div>
    `).join('');
}

function acceptEmergency(emergencyId) {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const emergencyIndex = emergencies.findIndex(e => e.id === emergencyId);
    
    if (emergencyIndex !== -1) {
        const availableOfficer = officers.find(o => o.available);
        if (availableOfficer) {
            emergencies[emergencyIndex].status = 'assigned';
            emergencies[emergencyIndex].assignedOfficer = availableOfficer;
            availableOfficer.available = false;
            
            localStorage.setItem('emergencies', JSON.stringify(emergencies));
            loadEmergencyCases();
            loadDashboard();
            
            alert(`Emergency assigned to ${availableOfficer.name}`);
        } else {
            alert('No officers available at the moment');
        }
    }
}

function loadAllCases() {
    const cases = JSON.parse(localStorage.getItem('cases') || '[]');
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const allCases = [...cases, ...emergencies];
    
    const casesList = document.getElementById('casesList');
    
    if (allCases.length === 0) {
        casesList.innerHTML = '<p>No cases found</p>';
        return;
    }
    
    // Populate area filter
    const areas = [...new Set(allCases.map(c => getAreaFromLocation(c.location)))];
    const areaFilter = document.getElementById('areaFilter');
    areaFilter.innerHTML = '<option value="">All Areas</option>' + 
        areas.map(area => `<option value="${area}">${area}</option>`).join('');
    
    displayCases(allCases);
}

function displayCases(cases) {
    const casesList = document.getElementById('casesList');
    
    casesList.innerHTML = cases.map(caseItem => `
        <div class="case-item status-${caseItem.status}">
            <h4>${caseItem.type === 'emergency' ? '🚨 Emergency' : '📝 Case'} - ${caseItem.id}</h4>
            <p><strong>User:</strong> ${caseItem.userName}</p>
            <p><strong>Phone:</strong> ${caseItem.userId}</p>
            <p><strong>Area:</strong> ${getAreaFromLocation(caseItem.location)}</p>
            <p><strong>Time:</strong> ${new Date(caseItem.timestamp).toLocaleString()}</p>
            <p><strong>Status:</strong> ${caseItem.status.toUpperCase()}</p>
            
            <div class="case-actions">
                <select onchange="updateCaseStatus('${caseItem.id}', this.value)">
                    <option value="">Update Status</option>
                    <option value="pending" ${caseItem.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="investigation" ${caseItem.status === 'investigation' ? 'selected' : ''}>Investigation</option>
                    <option value="solved" ${caseItem.status === 'solved' ? 'selected' : ''}>Solved</option>
                    <option value="closed" ${caseItem.status === 'closed' ? 'selected' : ''}>Closed</option>
                </select>
                ${caseItem.status === 'pending' && !caseItem.assignedOfficer ? `
                    <button class="assign-btn" onclick="assignOfficer('${caseItem.id}')">Assign Officer</button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function getAreaFromLocation(location) {
    // Simulate area detection based on coordinates
    const lat = location.latitude;
    const lng = location.longitude;
    
    // Tamil Nadu regions
    if (lat >= 13.0 && lat <= 13.2 && lng >= 80.1 && lng <= 80.3) {
        if (lat > 13.15) return 'Chennai North';
        if (lat > 13.08) return 'Chennai Central';
        return 'Chennai South';
    }
    if (lat >= 11.0 && lat <= 11.1 && lng >= 76.9 && lng <= 77.1) return 'Coimbatore';
    if (lat >= 9.9 && lat <= 10.0 && lng >= 78.0 && lng <= 78.2) return 'Madurai';
    if (lat >= 11.6 && lat <= 11.7 && lng >= 78.1 && lng <= 78.2) return 'Salem';
    if (lat >= 10.7 && lat <= 10.9 && lng >= 78.6 && lng <= 78.8) return 'Tiruchirappalli';
    
    // Karnataka regions
    if (lat >= 12.9 && lat <= 13.1 && lng >= 77.5 && lng <= 77.7) return 'Bangalore Urban';
    if (lat >= 15.3 && lat <= 15.4 && lng >= 75.1 && lng <= 75.2) return 'Belgaum';
    if (lat >= 14.4 && lat <= 14.5 && lng >= 75.9 && lng <= 76.0) return 'Davangere';
    if (lat >= 13.3 && lat <= 13.4 && lng >= 74.7 && lng <= 74.8) return 'Mangalore';
    
    // Kerala regions
    if (lat >= 8.4 && lat <= 8.6 && lng >= 76.9 && lng <= 77.1) return 'Thiruvananthapuram';
    if (lat >= 9.9 && lat <= 10.1 && lng >= 76.2 && lng <= 76.4) return 'Kochi';
    if (lat >= 11.2 && lat <= 11.3 && lng >= 75.7 && lng <= 75.9) return 'Kozhikode';
    if (lat >= 10.5 && lat <= 10.6 && lng >= 76.2 && lng <= 76.3) return 'Thrissur';
    
    // Andhra Pradesh regions
    if (lat >= 17.3 && lat <= 17.5 && lng >= 78.4 && lng <= 78.6) return 'Hyderabad';
    if (lat >= 16.2 && lat <= 16.4 && lng >= 81.1 && lng <= 81.3) return 'Kakinada';
    if (lat >= 16.5 && lat <= 16.7 && lng >= 80.6 && lng <= 80.8) return 'Vijayawada';
    if (lat >= 13.6 && lat <= 13.8 && lng >= 79.4 && lng <= 79.6) return 'Tirupati';
    
    // Maharashtra regions
    if (lat >= 19.0 && lat <= 19.3 && lng >= 72.8 && lng <= 73.0) return 'Mumbai';
    if (lat >= 18.4 && lat <= 18.6 && lng >= 73.8 && lng <= 74.0) return 'Pune';
    if (lat >= 21.1 && lat <= 21.2 && lng >= 79.0 && lng <= 79.1) return 'Nagpur';
    if (lat >= 19.8 && lat <= 19.9 && lng >= 75.3 && lng <= 75.4) return 'Aurangabad';
    
    // Default fallback
    return 'Other Region';
}

function updateCaseStatus(caseId, newStatus) {
    if (!newStatus) return;
    
    let cases = JSON.parse(localStorage.getItem('cases') || '[]');
    let emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    
    const caseIndex = cases.findIndex(c => c.id === caseId);
    const emergencyIndex = emergencies.findIndex(e => e.id === caseId);
    
    if (caseIndex !== -1) {
        cases[caseIndex].status = newStatus;
        localStorage.setItem('cases', JSON.stringify(cases));
    } else if (emergencyIndex !== -1) {
        emergencies[emergencyIndex].status = newStatus;
        localStorage.setItem('emergencies', JSON.stringify(emergencies));
    }
    
    loadAllCases();
    loadDashboard();
    generateAnalytics();
}

function assignOfficer(caseId) {
    const availableOfficer = officers.find(o => o.available);
    if (!availableOfficer) {
        alert('No officers available');
        return;
    }
    
    let cases = JSON.parse(localStorage.getItem('cases') || '[]');
    let emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    
    const caseIndex = cases.findIndex(c => c.id === caseId);
    const emergencyIndex = emergencies.findIndex(e => e.id === caseId);
    
    if (caseIndex !== -1) {
        cases[caseIndex].assignedOfficer = availableOfficer;
        cases[caseIndex].status = 'investigation';
        localStorage.setItem('cases', JSON.stringify(cases));
    } else if (emergencyIndex !== -1) {
        emergencies[emergencyIndex].assignedOfficer = availableOfficer;
        emergencies[emergencyIndex].status = 'assigned';
        localStorage.setItem('emergencies', JSON.stringify(emergencies));
    }
    
    availableOfficer.available = false;
    loadAllCases();
    loadDashboard();
    
    // Start live tracking for emergencies
    if (emergencyIndex !== -1) {
        startPoliceTracking(emergencies[emergencyIndex]);
    }
}

// Live tracking variables
let policeMap, policeUserMarker, policeOfficerMarker, policeDirectionsService, policeDirectionsRenderer;
let currentTrackingCase = null;
let policeTrackingInterval = null;

function startPoliceTracking(emergencyCase) {
    currentTrackingCase = emergencyCase;
    
    // Show tracking section
    document.getElementById('liveTrackingSection').classList.remove('hidden');
    document.getElementById('trackingCaseId').textContent = emergencyCase.id;
    document.getElementById('trackingUserName').textContent = emergencyCase.userName;
    document.getElementById('trackingUserPhone').textContent = emergencyCase.userId;
    
    // Initialize police map
    initializePoliceMap(emergencyCase);
    
    // Start tracking updates
    policeTrackingInterval = setInterval(() => {
        updatePoliceTracking();
    }, 2000);
}

function initializePoliceMap(emergencyCase) {
    const userLat = emergencyCase.location.latitude;
    const userLng = emergencyCase.location.longitude;
    const policeStationLat = 13.0827;
    const policeStationLng = 80.2707;
    
    const userLocation = { lat: userLat, lng: userLng };
    const policeStation = { lat: policeStationLat, lng: policeStationLng };
    
    // Center map
    const centerLat = (userLat + policeStationLat) / 2;
    const centerLng = (userLng + policeStationLng) / 2;
    
    policeMap = new google.maps.Map(document.getElementById('policeGoogleMap'), {
        zoom: 13,
        center: { lat: centerLat, lng: centerLng },
        mapTypeId: 'roadmap'
    });
    
    // User marker (red)
    policeUserMarker = new google.maps.Marker({
        position: userLocation,
        map: policeMap,
        title: 'User Location',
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
    policeOfficerMarker = new google.maps.Marker({
        position: policeStation,
        map: policeMap,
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
    
    // Directions
    policeDirectionsService = new google.maps.DirectionsService();
    policeDirectionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#4facfe',
            strokeWeight: 4
        }
    });
    policeDirectionsRenderer.setMap(policeMap);
    
    // Calculate route
    policeDirectionsService.route({
        origin: policeStation,
        destination: userLocation,
        travelMode: google.maps.TravelMode.DRIVING
    }, (result, status) => {
        if (status === 'OK') {
            policeDirectionsRenderer.setDirections(result);
        }
    });
    
    // Initialize officer position
    currentTrackingCase.officerPosition = policeStation;
}

function updatePoliceTracking() {
    if (!currentTrackingCase || !policeOfficerMarker) return;
    
    const userLat = currentTrackingCase.location.latitude;
    const userLng = currentTrackingCase.location.longitude;
    
    // Move officer toward user
    const deltaLat = (userLat - currentTrackingCase.officerPosition.lat) * 0.05;
    const deltaLng = (userLng - currentTrackingCase.officerPosition.lng) * 0.05;
    
    currentTrackingCase.officerPosition.lat += deltaLat;
    currentTrackingCase.officerPosition.lng += deltaLng;
    
    // Update marker
    policeOfficerMarker.setPosition(currentTrackingCase.officerPosition);
    
    // Update distance and ETA
    const distance = calculateDistance(
        currentTrackingCase.officerPosition.lat,
        currentTrackingCase.officerPosition.lng,
        userLat,
        userLng
    );
    
    document.getElementById('trackingDistance').textContent = distance.toFixed(1) + ' km';
    document.getElementById('trackingETA').textContent = Math.max(1, Math.round(distance * 3)) + ' min';
    
    // Check arrival
    if (distance < 0.1) {
        clearInterval(policeTrackingInterval);
        updateOfficerStatus('arrived');
    }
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

function updateOfficerStatus(status) {
    if (!currentTrackingCase) return;
    
    let emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const index = emergencies.findIndex(e => e.id === currentTrackingCase.id);
    
    if (index !== -1) {
        emergencies[index].status = status;
        localStorage.setItem('emergencies', JSON.stringify(emergencies));
        
        if (status === 'arrived') {
            alert('Officer has arrived at the location!');
            document.getElementById('trackingETA').textContent = 'Arrived';
            document.getElementById('trackingDistance').textContent = '0 km';
        }
        
        loadEmergencyCases();
        loadDashboard();
    }
}

function closeLiveTracking() {
    document.getElementById('liveTrackingSection').classList.add('hidden');
    if (policeTrackingInterval) {
        clearInterval(policeTrackingInterval);
    }
    currentTrackingCase = null;
}

// Main live tracking dashboard
let mainTrackingMap, mainUserMarker, mainOfficerMarker, mainDirectionsService, mainDirectionsRenderer;
let mainTrackingCase = null;
let mainTrackingInterval = null;

function loadLiveTracking() {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const activeEmergencies = emergencies.filter(e => e.status === 'assigned' || e.status === 'pending');
    
    const activeList = document.getElementById('activeEmergencyList');
    
    if (activeEmergencies.length === 0) {
        activeList.innerHTML = '<p style="color: #666; text-align: center; padding: 20px;">No active emergency cases</p>';
        return;
    }
    
    activeList.innerHTML = activeEmergencies.map(emergency => `
        <div onclick="startMainTracking('${emergency.id}')" style="
            padding: 15px;
            margin: 10px 0;
            border: 2px solid #e1e8ed;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s;
            background: ${emergency.status === 'assigned' ? '#e8f5e8' : '#fff3cd'};
        " onmouseover="this.style.borderColor='#4facfe'" onmouseout="this.style.borderColor='#e1e8ed'">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="margin: 0; color: #2c3e50;">🚨 ${emergency.id}</h4>
                    <p style="margin: 5px 0; color: #666;"><strong>User:</strong> ${emergency.userName}</p>
                    <p style="margin: 5px 0; color: #666;"><strong>Phone:</strong> ${emergency.userId}</p>
                </div>
                <div style="text-align: right;">
                    <div style="padding: 4px 12px; background: ${emergency.status === 'assigned' ? '#27ae60' : '#f39c12'}; color: white; border-radius: 15px; font-size: 12px; font-weight: 600;">
                        ${emergency.status.toUpperCase()}
                    </div>
                    ${emergency.assignedOfficer ? `<p style="margin: 5px 0; font-size: 12px; color: #666;">${emergency.assignedOfficer.name}</p>` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function startMainTracking(emergencyId) {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const emergency = emergencies.find(e => e.id === emergencyId);
    
    if (!emergency) return;
    
    mainTrackingCase = emergency;
    
    // Update UI
    document.getElementById('currentTrackingTitle').textContent = `Tracking: ${emergency.id} - ${emergency.userName}`;
    document.getElementById('trackingStatus').textContent = 'Active Tracking';
    document.getElementById('trackingStatus').style.background = '#27ae60';
    document.getElementById('trackingStatus').style.color = 'white';
    
    // Initialize main map
    initializeMainTrackingMap(emergency);
    
    // Start tracking updates
    if (mainTrackingInterval) clearInterval(mainTrackingInterval);
    mainTrackingInterval = setInterval(() => {
        updateMainTracking();
    }, 2000);
}

function initializeMainTrackingMap(emergency) {
    const userLat = emergency.location.latitude;
    const userLng = emergency.location.longitude;
    const policeStationLat = 13.0827;
    const policeStationLng = 80.2707;
    
    const userLocation = { lat: userLat, lng: userLng };
    const policeStation = { lat: policeStationLat, lng: policeStationLng };
    
    // Center map
    const centerLat = (userLat + policeStationLat) / 2;
    const centerLng = (userLng + policeStationLng) / 2;
    
    mainTrackingMap = new google.maps.Map(document.getElementById('mainGoogleMap'), {
        zoom: 13,
        center: { lat: centerLat, lng: centerLng },
        mapTypeId: 'roadmap'
    });
    
    // User marker (red)
    mainUserMarker = new google.maps.Marker({
        position: userLocation,
        map: mainTrackingMap,
        title: 'Emergency Location',
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 15,
            fillColor: '#e74c3c',
            fillOpacity: 1,
            strokeColor: 'white',
            strokeWeight: 4
        }
    });
    
    // Officer marker (green)
    mainOfficerMarker = new google.maps.Marker({
        position: policeStation,
        map: mainTrackingMap,
        title: 'Police Officer',
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 15,
            fillColor: '#27ae60',
            fillOpacity: 1,
            strokeColor: 'white',
            strokeWeight: 4
        }
    });
    
    // Directions
    mainDirectionsService = new google.maps.DirectionsService();
    mainDirectionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#4facfe',
            strokeWeight: 6
        }
    });
    mainDirectionsRenderer.setMap(mainTrackingMap);
    
    // Calculate route
    mainDirectionsService.route({
        origin: policeStation,
        destination: userLocation,
        travelMode: google.maps.TravelMode.DRIVING
    }, (result, status) => {
        if (status === 'OK') {
            mainDirectionsRenderer.setDirections(result);
        }
    });
    
    // Initialize officer position
    mainTrackingCase.officerPosition = policeStation;
}

function updateMainTracking() {
    if (!mainTrackingCase || !mainOfficerMarker) return;
    
    const userLat = mainTrackingCase.location.latitude;
    const userLng = mainTrackingCase.location.longitude;
    
    // Move officer toward user
    const deltaLat = (userLat - mainTrackingCase.officerPosition.lat) * 0.03;
    const deltaLng = (userLng - mainTrackingCase.officerPosition.lng) * 0.03;
    
    mainTrackingCase.officerPosition.lat += deltaLat;
    mainTrackingCase.officerPosition.lng += deltaLng;
    
    // Update marker
    mainOfficerMarker.setPosition(mainTrackingCase.officerPosition);
    
    // Check arrival
    const distance = calculateDistance(
        mainTrackingCase.officerPosition.lat,
        mainTrackingCase.officerPosition.lng,
        userLat,
        userLng
    );
    
    if (distance < 0.1) {
        clearInterval(mainTrackingInterval);
        document.getElementById('trackingStatus').textContent = 'Officer Arrived';
        document.getElementById('trackingStatus').style.background = '#e74c3c';
        alert('🚔 Officer has arrived at the emergency location!');
    }
}

function refreshTracking() {
    loadLiveTracking();
    if (mainTrackingCase) {
        startMainTracking(mainTrackingCase.id);
    }
}

function viewAllOfficers() {
    alert('All Officers View:\n\n👮 Officer Smith - Available\n👮 Officer Johnson - On Duty\n👮 Officer Brown - Available');
}

function emergencyAlert() {
    alert('🚨 EMERGENCY ALERT SENT\n\nAll available officers have been notified of high-priority emergency situations.');
}

// Officer assignment functionality
let selectedEmergencyForAssignment = null;
let selectedOfficerForAssignment = null;

// Enhanced officers list with more details
let detailedOfficers = [
    { id: 1, name: 'Officer Smith', badge: 'P001', phone: '+91-9876543210', location: { latitude: 13.0827, longitude: 80.2707 }, available: true, experience: '5 years' },
    { id: 2, name: 'Officer Johnson', badge: 'P002', phone: '+91-9876543211', location: { latitude: 13.0878, longitude: 80.2785 }, available: true, experience: '3 years' },
    { id: 3, name: 'Officer Brown', badge: 'P003', phone: '+91-9876543212', location: { latitude: 13.0732, longitude: 80.2609 }, available: true, experience: '7 years' },
    { id: 4, name: 'Officer Davis', badge: 'P004', phone: '+91-9876543213', location: { latitude: 13.0901, longitude: 80.2750 }, available: true, experience: '4 years' },
    { id: 5, name: 'Officer Wilson', badge: 'P005', phone: '+91-9876543214', location: { latitude: 13.0756, longitude: 80.2834 }, available: false, experience: '6 years' }
];

function showAssignOfficerModal() {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const pendingEmergencies = emergencies.filter(e => e.status === 'pending');
    
    if (pendingEmergencies.length === 0) {
        alert('No pending emergency cases to assign officers to.');
        return;
    }
    
    // Show modal
    document.getElementById('assignOfficerModal').style.display = 'block';
    
    // Show emergency selection if multiple pending
    if (pendingEmergencies.length === 1) {
        selectedEmergencyForAssignment = pendingEmergencies[0];
        document.getElementById('modalEmergencyInfo').textContent = `Assigning officer to: ${selectedEmergencyForAssignment.id} - ${selectedEmergencyForAssignment.userName}`;
    } else {
        // For now, use the first pending emergency
        selectedEmergencyForAssignment = pendingEmergencies[0];
        document.getElementById('modalEmergencyInfo').textContent = `Assigning officer to: ${selectedEmergencyForAssignment.id} - ${selectedEmergencyForAssignment.userName}`;
    }
    
    // Populate officers list
    const officersList = document.getElementById('officersList');
    officersList.innerHTML = detailedOfficers.map(officer => `
        <div onclick="selectOfficer(${officer.id})" style="
            padding: 15px;
            margin: 10px 0;
            border: 2px solid ${officer.available ? '#e1e8ed' : '#f8d7da'};
            border-radius: 10px;
            cursor: ${officer.available ? 'pointer' : 'not-allowed'};
            background: ${officer.available ? 'white' : '#f8f9fa'};
            opacity: ${officer.available ? '1' : '0.6'};
        " id="officer-${officer.id}">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="margin: 0; color: #2c3e50;">👮 ${officer.name}</h4>
                    <p style="margin: 5px 0; color: #666; font-size: 14px;">Badge: ${officer.badge} | Experience: ${officer.experience}</p>
                    <p style="margin: 5px 0; color: #666; font-size: 14px;">Phone: ${officer.phone}</p>
                </div>
                <div style="text-align: right;">
                    <div style="padding: 4px 12px; background: ${officer.available ? '#27ae60' : '#e74c3c'}; color: white; border-radius: 15px; font-size: 12px; font-weight: 600;">
                        ${officer.available ? 'AVAILABLE' : 'ON DUTY'}
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function selectOfficer(officerId) {
    const officer = detailedOfficers.find(o => o.id === officerId);
    if (!officer || !officer.available) return;
    
    // Clear previous selection
    document.querySelectorAll('[id^="officer-"]').forEach(el => {
        el.style.borderColor = '#e1e8ed';
        el.style.background = 'white';
    });
    
    // Highlight selected officer
    const selectedEl = document.getElementById(`officer-${officerId}`);
    selectedEl.style.borderColor = '#4facfe';
    selectedEl.style.background = '#f0f8ff';
    
    selectedOfficerForAssignment = officer;
    document.getElementById('confirmAssignBtn').disabled = false;
}

function confirmOfficerAssignment() {
    if (!selectedEmergencyForAssignment || !selectedOfficerForAssignment) return;
    
    // Update emergency with assigned officer
    let emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const emergencyIndex = emergencies.findIndex(e => e.id === selectedEmergencyForAssignment.id);
    
    if (emergencyIndex !== -1) {
        emergencies[emergencyIndex].status = 'assigned';
        emergencies[emergencyIndex].assignedOfficer = selectedOfficerForAssignment;
        emergencies[emergencyIndex].assignmentTime = new Date().toISOString();
        localStorage.setItem('emergencies', JSON.stringify(emergencies));
        
        // Mark officer as unavailable
        selectedOfficerForAssignment.available = false;
        
        alert(`Officer ${selectedOfficerForAssignment.name} has been assigned to emergency ${selectedEmergencyForAssignment.id}`);
        
        // Refresh displays
        loadEmergencyCases();
        loadLiveTracking();
        loadDashboard();
        
        // Close modal
        closeAssignOfficerModal();
        
        // Start tracking the assigned case
        startMainTracking(selectedEmergencyForAssignment.id);
    }
}

function closeAssignOfficerModal() {
    document.getElementById('assignOfficerModal').style.display = 'none';
    selectedEmergencyForAssignment = null;
    selectedOfficerForAssignment = null;
    document.getElementById('confirmAssignBtn').disabled = true;
}

// Multi-case tracking functionality
let isMultiTracking = false;
let multiTrackingMarkers = [];
let multiTrackingInterval = null;

function toggleMultiTracking() {
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const assignedEmergencies = emergencies.filter(e => e.status === 'assigned' && e.assignedOfficer);
    
    if (assignedEmergencies.length < 3) {
        alert(`Multi-tracking requires at least 3 assigned emergency cases. Currently: ${assignedEmergencies.length} cases.`);
        return;
    }
    
    isMultiTracking = !isMultiTracking;
    
    if (isMultiTracking) {
        startMultiTracking(assignedEmergencies);
        document.getElementById('multiTrackingBtn').textContent = 'Single Track';
        document.getElementById('multiTrackingBtn').style.background = '#e74c3c';
    } else {
        stopMultiTracking();
        document.getElementById('multiTrackingBtn').textContent = 'Multi-Track';
        document.getElementById('multiTrackingBtn').style.background = '#4facfe';
    }
}

function startMultiTracking(emergencies) {
    // Update UI
    document.getElementById('currentTrackingTitle').textContent = `Multi-Tracking: ${emergencies.length} Emergency Cases`;
    document.getElementById('trackingStatus').textContent = 'Multi-Track Active';
    document.getElementById('trackingStatus').style.background = '#e74c3c';
    document.getElementById('trackingStatus').style.color = 'white';
    
    // Initialize multi-tracking map
    initializeMultiTrackingMap(emergencies);
    
    // Start multi-tracking updates
    if (multiTrackingInterval) clearInterval(multiTrackingInterval);
    multiTrackingInterval = setInterval(() => {
        updateMultiTracking(emergencies);
    }, 2000);
}

function initializeMultiTrackingMap(emergencies) {
    // Calculate map bounds to fit all emergencies
    let minLat = Math.min(...emergencies.map(e => e.location.latitude));
    let maxLat = Math.max(...emergencies.map(e => e.location.latitude));
    let minLng = Math.min(...emergencies.map(e => e.location.longitude));
    let maxLng = Math.max(...emergencies.map(e => e.location.longitude));
    
    // Add police station to bounds
    const policeStationLat = 13.0827;
    const policeStationLng = 80.2707;
    minLat = Math.min(minLat, policeStationLat);
    maxLat = Math.max(maxLat, policeStationLat);
    minLng = Math.min(minLng, policeStationLng);
    maxLng = Math.max(maxLng, policeStationLng);
    
    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    
    mainTrackingMap = new google.maps.Map(document.getElementById('mainGoogleMap'), {
        zoom: 12,
        center: { lat: centerLat, lng: centerLng },
        mapTypeId: 'roadmap'
    });
    
    // Clear existing markers
    multiTrackingMarkers = [];
    
    // Create markers for each emergency case
    emergencies.forEach((emergency, index) => {
        const colors = ['#e74c3c', '#9b59b6', '#f39c12', '#2ecc71', '#3498db'];
        const color = colors[index % colors.length];
        
        // User marker
        const userMarker = new google.maps.Marker({
            position: { lat: emergency.location.latitude, lng: emergency.location.longitude },
            map: mainTrackingMap,
            title: `Emergency: ${emergency.id}`,
            icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 12,
                fillColor: color,
                fillOpacity: 1,
                strokeColor: 'white',
                strokeWeight: 3
            },
            label: {
                text: (index + 1).toString(),
                color: 'white',
                fontWeight: 'bold'
            }
        });
        
        // Officer marker (starts at police station)
        const officerMarker = new google.maps.Marker({
            position: { lat: policeStationLat, lng: policeStationLng },
            map: mainTrackingMap,
            title: `Officer: ${emergency.assignedOfficer.name}`,
            icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 10,
                fillColor: '#27ae60',
                fillOpacity: 1,
                strokeColor: 'white',
                strokeWeight: 3
            },
            label: {
                text: emergency.assignedOfficer.badge.slice(-1),
                color: 'white',
                fontWeight: 'bold',
                fontSize: '12px'
            }
        });
        
        // Initialize officer position
        emergency.officerPosition = { lat: policeStationLat, lng: policeStationLng };
        
        multiTrackingMarkers.push({
            emergency: emergency,
            userMarker: userMarker,
            officerMarker: officerMarker,
            color: color
        });
        
        // Add info window
        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="padding: 10px;">
                    <h4 style="margin: 0 0 10px 0; color: ${color};">🚨 ${emergency.id}</h4>
                    <p style="margin: 5px 0;"><strong>User:</strong> ${emergency.userName}</p>
                    <p style="margin: 5px 0;"><strong>Officer:</strong> ${emergency.assignedOfficer.name}</p>
                    <p style="margin: 5px 0;"><strong>Badge:</strong> ${emergency.assignedOfficer.badge}</p>
                </div>
            `
        });
        
        userMarker.addListener('click', () => {
            infoWindow.open(mainTrackingMap, userMarker);
        });
    });
    
    // Fit map to show all markers
    const bounds = new google.maps.LatLngBounds();
    multiTrackingMarkers.forEach(marker => {
        bounds.extend(marker.userMarker.getPosition());
        bounds.extend(marker.officerMarker.getPosition());
    });
    mainTrackingMap.fitBounds(bounds);
}

function updateMultiTracking(emergencies) {
    multiTrackingMarkers.forEach(markerData => {
        const emergency = markerData.emergency;
        const userLat = emergency.location.latitude;
        const userLng = emergency.location.longitude;
        
        // Move officer toward user
        const deltaLat = (userLat - emergency.officerPosition.lat) * 0.02;
        const deltaLng = (userLng - emergency.officerPosition.lng) * 0.02;
        
        emergency.officerPosition.lat += deltaLat;
        emergency.officerPosition.lng += deltaLng;
        
        // Update officer marker position
        markerData.officerMarker.setPosition(emergency.officerPosition);
        
        // Check if officer arrived
        const distance = calculateDistance(
            emergency.officerPosition.lat,
            emergency.officerPosition.lng,
            userLat,
            userLng
        );
        
        if (distance < 0.1) {
            // Officer arrived - change marker color
            markerData.officerMarker.setIcon({
                path: google.maps.SymbolPath.CIRCLE,
                scale: 10,
                fillColor: '#e74c3c',
                fillOpacity: 1,
                strokeColor: 'white',
                strokeWeight: 3
            });
        }
    });
}

function stopMultiTracking() {
    if (multiTrackingInterval) {
        clearInterval(multiTrackingInterval);
    }
    
    // Clear markers
    multiTrackingMarkers.forEach(markerData => {
        markerData.userMarker.setMap(null);
        markerData.officerMarker.setMap(null);
    });
    multiTrackingMarkers = [];
    
    // Reset UI
    document.getElementById('currentTrackingTitle').textContent = 'Select an emergency case to start tracking';
    document.getElementById('trackingStatus').textContent = 'Standby';
    document.getElementById('trackingStatus').style.background = '#f8f9fa';
    document.getElementById('trackingStatus').style.color = '#333';
    
    // Reset map
    document.getElementById('mainGoogleMap').innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666;">Click on an emergency case to start live tracking</div>';
}

let charts = {};

function generateAnalytics() {
    const cases = JSON.parse(localStorage.getItem('cases') || '[]');
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    const allCases = [...cases, ...emergencies];
    
    generateStateChart(allCases);
    generateDistrictChart(allCases);
    generateStatusChart(allCases);
    generateTrendChart(allCases);
}

function generateStateChart(cases) {
    const stateStats = {};
    cases.forEach(c => {
        const state = c.state || 'Unknown';
        stateStats[state] = (stateStats[state] || 0) + 1;
    });
    
    const ctx = document.getElementById('stateChart').getContext('2d');
    if (charts.stateChart) charts.stateChart.destroy();
    
    charts.stateChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(stateStats),
            datasets: [{
                data: Object.values(stateStats),
                backgroundColor: ['#4facfe', '#00f2fe', '#667eea', '#764ba2', '#f39c12', '#e74c3c']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function generateDistrictChart(cases) {
    const districtStats = {};
    cases.forEach(c => {
        const district = c.district || 'Unknown';
        districtStats[district] = (districtStats[district] || 0) + 1;
    });
    
    const ctx = document.getElementById('districtChart').getContext('2d');
    if (charts.districtChart) charts.districtChart.destroy();
    
    charts.districtChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(districtStats),
            datasets: [{
                data: Object.values(districtStats),
                backgroundColor: ['#27ae60', '#2ecc71', '#3498db', '#9b59b6', '#e67e22', '#e74c3c']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function generateStatusChart(cases) {
    const statusStats = {};
    cases.forEach(c => {
        statusStats[c.status] = (statusStats[c.status] || 0) + 1;
    });
    
    const ctx = document.getElementById('statusChart').getContext('2d');
    if (charts.statusChart) charts.statusChart.destroy();
    
    charts.statusChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(statusStats).map(s => s.toUpperCase()),
            datasets: [{
                data: Object.values(statusStats),
                backgroundColor: ['#f39c12', '#3498db', '#27ae60', '#95a5a6']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function generateTrendChart(cases) {
    const monthStats = {};
    cases.forEach(c => {
        const month = new Date(c.timestamp).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        monthStats[month] = (monthStats[month] || 0) + 1;
    });
    
    const ctx = document.getElementById('trendChart').getContext('2d');
    if (charts.trendChart) charts.trendChart.destroy();
    
    charts.trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(monthStats),
            datasets: [{
                label: 'Cases Filed',
                data: Object.values(monthStats),
                borderColor: '#4facfe',
                backgroundColor: 'rgba(79, 172, 254, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// Filter functionality
document.getElementById('statusFilter').addEventListener('change', function() {
    filterCases();
});

document.getElementById('areaFilter').addEventListener('change', function() {
    filterCases();
});

function filterCases() {
    const statusFilter = document.getElementById('statusFilter').value;
    const areaFilter = document.getElementById('areaFilter').value;
    
    const cases = JSON.parse(localStorage.getItem('cases') || '[]');
    const emergencies = JSON.parse(localStorage.getItem('emergencies') || '[]');
    let allCases = [...cases, ...emergencies];
    
    if (statusFilter) {
        allCases = allCases.filter(c => c.status === statusFilter);
    }
    
    if (areaFilter) {
        allCases = allCases.filter(c => getAreaFromLocation(c.location) === areaFilter);
    }
    
    displayCases(allCases);
}