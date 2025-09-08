// Location data for India
const locationData = {
    states: [
        'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
        'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
        'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
        'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir',
        'Ladakh', 'Chandigarh', 'Dadra and Nagar Haveli', 'Daman and Diu', 'Lakshadweep', 'Puducherry'
    ],
    
    districts: {
        'Tamil Nadu': [
            'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul',
            'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai',
            'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
            'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni',
            'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli', 'Tirupathur', 'Tiruppur', 'Tiruvallur',
            'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar'
        ],
        'Karnataka': [
            'Bagalkot', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar', 'Chamarajanagar',
            'Chikballapur', 'Chikkamagaluru', 'Chitradurga', 'Dakshina Kannada', 'Davangere', 'Dharwad',
            'Gadag', 'Hassan', 'Haveri', 'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysuru',
            'Raichur', 'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada', 'Vijayapura', 'Yadgir'
        ],
        'Kerala': [
            'Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode',
            'Malappuram', 'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad'
        ],
        'Maharashtra': [
            'Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed', 'Bhandara', 'Buldhana', 'Chandrapur',
            'Dhule', 'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur', 'Latur',
            'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nanded', 'Nandurbar', 'Nashik', 'Osmanabad',
            'Palghar', 'Parbhani', 'Pune', 'Raigad', 'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg',
            'Solapur', 'Thane', 'Wardha', 'Washim', 'Yavatmal'
        ],
        'Gujarat': [
            'Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch', 'Bhavnagar', 'Botad',
            'Chhota Udepur', 'Dahod', 'Dang', 'Devbhoomi Dwarka', 'Gandhinagar', 'Gir Somnath', 'Jamnagar',
            'Junagadh', 'Kheda', 'Kutch', 'Mahisagar', 'Mehsana', 'Morbi', 'Narmada', 'Navsari',
            'Panchmahal', 'Patan', 'Porbandar', 'Rajkot', 'Sabarkantha', 'Surat', 'Surendranagar', 'Tapi', 'Vadodara', 'Valsad'
        ],
        'Delhi': ['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'North East Delhi', 'North West Delhi', 'Shahdara', 'South Delhi', 'South East Delhi', 'South West Delhi', 'West Delhi']
    },
    
    areas: {
        'Chennai': ['T. Nagar', 'Anna Nagar', 'Adyar', 'Velachery', 'Tambaram', 'Chrompet', 'Mylapore', 'Nungambakkam', 'Egmore', 'Guindy'],
        'Coimbatore': ['RS Puram', 'Gandhipuram', 'Peelamedu', 'Saravanampatti', 'Singanallur', 'Vadavalli', 'Ukkadam', 'Town Hall'],
        'Madurai': ['Anna Nagar', 'KK Nagar', 'Sellur', 'Vilangudi', 'Pasumalai', 'Thiruparankundram', 'Mattuthavani', 'Goripalayam'],
        'Salem': ['Fairlands', 'Five Roads', 'Hasthampatti', 'Suramangalam', 'Ammapet', 'Shevapet', 'Kondalampatti'],
        'Bengaluru Urban': ['Koramangala', 'Indiranagar', 'Whitefield', 'Electronic City', 'Marathahalli', 'BTM Layout', 'Jayanagar', 'Malleshwaram', 'HSR Layout'],
        'Mumbai City': ['Colaba', 'Fort', 'Marine Lines', 'Churchgate', 'Grant Road', 'Charni Road', 'Lower Parel', 'Mahalaxmi', 'Mumbai Central'],
        'Pune': ['Koregaon Park', 'Baner', 'Hinjewadi', 'Kothrud', 'Shivaji Nagar', 'Camp', 'Deccan', 'Pimpri', 'Chinchwad'],
        'Hyderabad': ['Banjara Hills', 'Jubilee Hills', 'Hitech City', 'Gachibowli', 'Kondapur', 'Madhapur', 'Secunderabad', 'Begumpet'],
        'New Delhi': ['Connaught Place', 'Karol Bagh', 'Lajpat Nagar', 'Khan Market', 'India Gate', 'Rajouri Garden', 'Janpath', 'Paharganj']
    }
};

// Initialize location dropdowns
function initializeLocationDropdowns() {
    const stateSelect = document.getElementById('caseState');
    
    // Populate states
    locationData.states.forEach(state => {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        stateSelect.appendChild(option);
    });
}

function loadDistricts() {
    const stateSelect = document.getElementById('caseState');
    const districtSelect = document.getElementById('caseDistrict');
    const areaSelect = document.getElementById('caseArea');
    
    const selectedState = stateSelect.value;
    
    // Clear and disable district and area dropdowns
    districtSelect.innerHTML = '<option value="">Select District</option>';
    areaSelect.innerHTML = '<option value="">Select Area</option>';
    districtSelect.disabled = true;
    areaSelect.disabled = true;
    
    if (selectedState && locationData.districts[selectedState]) {
        // Enable and populate districts
        districtSelect.disabled = false;
        locationData.districts[selectedState].forEach(district => {
            const option = document.createElement('option');
            option.value = district;
            option.textContent = district;
            districtSelect.appendChild(option);
        });
    }
}

function loadAreas() {
    const districtSelect = document.getElementById('caseDistrict');
    const areaSelect = document.getElementById('caseArea');
    
    const selectedDistrict = districtSelect.value;
    
    // Clear and disable area dropdown
    areaSelect.innerHTML = '<option value="">Select Area</option>';
    areaSelect.disabled = true;
    
    if (selectedDistrict && locationData.areas[selectedDistrict]) {
        // Enable and populate areas
        areaSelect.disabled = false;
        locationData.areas[selectedDistrict].forEach(area => {
            const option = document.createElement('option');
            option.value = area;
            option.textContent = area;
            areaSelect.appendChild(option);
        });
    } else {
        // If no predefined areas, enable for manual entry
        areaSelect.disabled = false;
        const option = document.createElement('option');
        option.value = 'Other';
        option.textContent = 'Other Area';
        areaSelect.appendChild(option);
    }
}