// scripts/populate-buses.js
// Populate database with sample bus data

require('dotenv').config();
const mongoose = require('mongoose');
const Bus = require('../models/Bus');
const Route = require('../models/Route');

const { connectDB } = require('../config/db');

const sampleRoutes = [
  {
    _id: new mongoose.Types.ObjectId(),
    name: "Route 1: Angul Station to NTPC",
    code: "R1",
    city: "Angul",
    stopIds: [], // Will be populated later if needed
    color: "#1E88E5",
    active: true
  },
  {
    _id: new mongoose.Types.ObjectId(),
    name: "Route 2: Angul to Talcher",
    code: "R2", 
    city: "Angul",
    stopIds: [], // Will be populated later if needed
    color: "#4CAF50",
    active: true
  }
];

const sampleBuses = [
  {
    vehicleNo: "OD-17-A-1001",
    route: null, // Will be set to route 1
    capacity: 40,
    active: true
  },
  {
    vehicleNo: "OD-17-A-1002",
    route: null, // Will be set to route 1
    capacity: 50,
    active: true
  },
  {
    vehicleNo: "OD-17-B-2001",
    route: null, // Will be set to route 2
    capacity: 45,
    active: true
  },
  {
    vehicleNo: "OD-17-B-2002",
    route: null, // Will be set to route 2
    capacity: 40,
    active: true
  },
  {
    vehicleNo: "OD-17-C-3001",
    route: null, // Will be set to route 1
    capacity: 35,
    active: true
  }
];

async function populateData() {
  try {
    console.log('Connecting to database...');
    await connectDB();
    
    console.log('Clearing existing data...');
    await Bus.deleteMany({});
    await Route.deleteMany({});
    
    console.log('Creating routes...');
    const createdRoutes = await Route.insertMany(sampleRoutes);
    
    console.log('Creating buses...');
    // Assign routes to buses
    sampleBuses[0].route = createdRoutes[0]._id; // Route 1
    sampleBuses[1].route = createdRoutes[0]._id; // Route 1
    sampleBuses[2].route = createdRoutes[1]._id; // Route 2
    sampleBuses[3].route = createdRoutes[1]._id; // Route 2
    sampleBuses[4].route = createdRoutes[0]._id; // Route 1
    
    const createdBuses = await Bus.insertMany(sampleBuses);
    
    console.log(`✅ Successfully created:
    - ${createdRoutes.length} routes
    - ${createdBuses.length} buses`);
    
    console.log('\n📍 Routes created:');
    createdRoutes.forEach(route => {
      console.log(`- ${route.name} (${route.code})`);
    });
    
    console.log('\n🚌 Buses created:');
    createdBuses.forEach(bus => {
      console.log(`- ${bus.vehicleNo} (Capacity: ${bus.capacity} seats)`);
    });
    
  } catch (error) {
    console.error('❌ Error populating data:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
}

populateData();