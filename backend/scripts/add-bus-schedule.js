/**
 * Script to add BUBT bus schedule information to the knowledge base
 * 
 * Usage: node scripts/add-bus-schedule.js
 */

require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://localhost:5000/api/add-text';

const BUS_SCHEDULE_INFO = `
BUBT BUS SCHEDULE & TRANSPORTATION SERVICES
Official Bus Route Information

OPERATING HOURS
- Day Service: 7:00 AM - 5:00 PM
- Evening/Night Service: 4:10 PM - 9:25 PM

BUS ROUTES - DETAILED INFORMATION

ROUTE B1: BURIGANGA
Operating Times: 
- Day: 7:00 AM - 5:00 PM
- Evening/Night: 4:10 PM - 9:25 PM

Route Stops (in order):
1. Asad Gate
2. Shyamoli
3. Mirpur-1
4. Rainkhola
5. BUBT (Final Destination)

ROUTE B2: BRAHMAPUTRA
Operating Times: 
- Day: 7:00 AM - 5:00 PM
- Evening/Night: 4:10 PM - 9:25 PM

Route Stops (in order):
1. Hemayetpur
2. Amin Bazar
3. Gabtoli
4. Mazar Road
5. Mirpur-1
6. Rainkhola
7. BUBT (Final Destination)

ROUTE B3: PADMA
Operating Times: 
- Day: 7:00 AM - 5:00 PM
- Evening/Night: 4:10 PM - 9:25 PM

Route Stops (in order):
1. Shyamoli (Shishu Mela)
2. Agargaon
3. Kazipara
4. Mirpur-10
5. Proshikha
6. BUBT (Final Destination)

ROUTE B4: MEGHNA
Operating Times: 
- Day: 7:00 AM - 5:00 PM
- Evening/Night: 4:10 PM - 9:25 PM

Route Stops (in order):
1. Mirpur-14
2. Mirpur-10 (Original)
3. Mirpur-11
4. Proshikha
5. BUBT (Final Destination)

ROUTE B5: JAMUNA
Operating Times: 
- Day: 7:00 AM - 5:00 PM
- Evening/Night: 4:10 PM - 9:25 PM

Route Stops (in order):
1. ECB Chattar
2. Kalshi Bridge
3. Mirpur-12
4. Duaripara
5. BUBT (Final Destination)

GENERAL INFORMATION
- All routes operate during both day and evening/night time slots
- All routes terminate at BUBT (Bangladesh University of Business and Technology)
- Students should check with the transportation office for any schedule changes or updates
- Bus services are available for students, faculty, and staff

CONTACT FOR TRANSPORTATION INQUIRIES
For bus schedule updates, route information, or transportation-related queries, please contact:
- BUBT Transportation Office
- Phone: 02-4803-6351, 02-4803-6352, 02-4803-6353
- Email: info@bubt.edu.bd

Note: Bus schedules are subject to change. Please verify current schedules with the transportation office.
`;

async function addBusSchedule() {
  console.log('🚌 Adding BUBT bus schedule information to knowledge base...\n');
  
  // Check if server is running
  try {
    await axios.get('http://localhost:5000/api/health');
  } catch (error) {
    console.error('❌ Error: Backend server is not running!');
    console.log('Please start the backend server first:');
    console.log('   cd backend && npm run dev');
    process.exit(1);
  }

  try {
    const response = await axios.post(API_URL, {
      text: BUS_SCHEDULE_INFO,
      source: 'BUBT-Bus-Schedule',
    });

    console.log('✅ Successfully added bus schedule information!');
    console.log(`\n📊 Statistics:`);
    console.log(`   - Chunks created: ${response.data.chunks}`);
    console.log(`   - Vectors stored: ${response.data.vectors}`);
    console.log(`   - Source: ${response.data.source}`);
    console.log('\n💡 You can now ask the chatbot about bus schedules and routes!');
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    process.exit(1);
  }
}

addBusSchedule();

