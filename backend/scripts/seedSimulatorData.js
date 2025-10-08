// backend/scripts/seedSimulatorData.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');

// Import models
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Stop = require('../models/Stop');
const Trip = require('../models/Trip');

async function seedSimulatorData() {
  try {
    console.log('🌱 Starting simulator data seeding...');
    
    // Connect to database
    await connectDB();
    
    // Load simulator config and bus schedules
    const configPath = path.join(process.cwd(), 'config', 'simulator_config.json');
    const schedulesPath = path.join(process.cwd(), 'frontend', 'public', 'routes', 'bus_schedules.json');
    
    if (!fs.existsSync(configPath)) {
      throw new Error('Simulator config file not found');
    }
    
    if (!fs.existsSync(schedulesPath)) {
      throw new Error('Bus schedules file not found');
    }
    
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    const schedules = JSON.parse(fs.readFileSync(schedulesPath, 'utf-8'));
    
    console.log(`📊 Found ${schedules.buses.length} buses in schedules`);
    
    // Clear existing simulator data (optional - be careful in production)
    const shouldClearExisting = process.argv.includes('--clear');
    if (shouldClearExisting) {
      console.log('🧹 Clearing existing buses and routes...');
      await Bus.deleteMany({});  // Clear all buses
      await Route.deleteMany({}); // Clear all routes 
      await Stop.deleteMany({});  // Clear all stops
    }
    
    // Create routes and stops
    const routesCreated = [];
    const stopsCreated = [];
    
    for (const busData of schedules.buses) {
      console.log(`Processing bus data for: ${busData.bus_number} (ID: ${busData.bus_id})`);
      
      // Create route if it doesn't exist
      let route = await Route.findOne({ 
        $or: [
          { code: busData.bus_id.toString() },
          { name: busData.route_name }
        ]
      });
      
      console.log(`Route lookup result:`, route ? `Found existing: ${route.name}` : 'Not found, will create');
      
      if (!route) {
        // Extract polyline from stops
        const polyline = busData.stops.map(stop => [stop.lat, stop.lon]);
        
        route = new Route({
          name: busData.route_name,
          code: busData.bus_id.toString(),
          city: 'Angul',
          polyline: JSON.stringify(polyline),
          color: '#1E88E5',
          active: true
        });
        
        await route.save();
        routesCreated.push(route);
        console.log(`✅ Created route: ${route.name}`);
      }
      
      // Create stops for this route
      for (const stopData of busData.stops) {
        let stop = await Stop.findOne({ 
          $or: [
            { stopId: stopData.stop_id },
            { 
              name: stopData.name,
              'geom.coordinates.0': { $gte: stopData.lon - 0.001, $lte: stopData.lon + 0.001 },
              'geom.coordinates.1': { $gte: stopData.lat - 0.001, $lte: stopData.lat + 0.001 }
            }
          ]
        });
        
        if (!stop) {
          stop = new Stop({
            stopId: stopData.stop_id,
            name: stopData.name,
            geom: {
              type: 'Point',
              coordinates: [stopData.lon, stopData.lat]
            },
            code: stopData.stop_id,
            city: 'Angul',
            amenities: stopData.halt ? ['seating', 'shelter'] : []
          });
          
          await stop.save();
          stopsCreated.push(stop);
          console.log(`📍 Created stop: ${stop.name}`);
        }
      }
    }
    
    // Create buses
    const busesCreated = [];
    
    for (const busData of schedules.buses) {
      let bus = await Bus.findOne({ 
        vehicleNo: busData.bus_number
      });
      
      if (!bus) {
        const route = await Route.findOne({ code: busData.bus_id.toString() });
        console.log(`Looking for route with code: ${busData.bus_id}, found:`, route ? route.name : 'null');
        
        if (!route) {
          throw new Error(`Route not found for bus ${busData.bus_number}. Expected route code: ${busData.bus_id}`);
        }
        
        bus = new Bus({
          vehicleNo: busData.bus_number,
          route: route._id, // route is guaranteed to exist here
          capacity: 50, // Default capacity
          active: true,
          lastKnown: {
            ts: busData.live_status?.last_update ? new Date(busData.live_status.last_update) : new Date(),
            lat: busData.live_status?.current_lat || busData.origin.lat,
            lon: busData.live_status?.current_lon || busData.origin.lon,
            speed: Math.floor(Math.random() * 60) + 20, // Random speed 20-80 km/h
            heading: Math.floor(Math.random() * 360) // Random direction
          }
        });
        
        await bus.save();
        busesCreated.push(bus);
        console.log(`🚌 Created bus: ${bus.vehicleNo} (${busData.route_name})`);
        
        // Create initial trip for this bus
        if (route) {
          const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
          
          const trip = new Trip({
            bus: bus._id,
            route: route._id,
            serviceDate: today,
            startTime: new Date(), // You can adjust this based on your needs
            status: 'PLANNED'
          });
          
          await trip.save();
          console.log(`🎫 Created trip for bus ${bus.vehicleNo}`);
        }
      }
    }
    
    console.log('\n✨ Seeding completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   Routes created: ${routesCreated.length}`);
    console.log(`   Stops created: ${stopsCreated.length}`);
    console.log(`   Buses created: ${busesCreated.length}`);
    
    // Update config file with new endpoint
    config.endpoint_url = `http://localhost:${process.env.PORT || 3001}/api/telemetry`;
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log('📝 Updated simulator config with new endpoint');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Helper functions
function calculateRouteDistance(polyline) {
  // Simple distance calculation between points
  let distance = 0;
  for (let i = 1; i < polyline.length; i++) {
    const [lat1, lon1] = polyline[i-1];
    const [lat2, lon2] = polyline[i];
    distance += getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2);
  }
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2-lat1);
  const dLon = deg2rad(lon2-lon1); 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg) {
  return deg * (Math.PI/180);
}

function calculateEstimatedTime(stops) {
  // Estimate based on number of stops (2 minutes per stop + travel time)
  return stops.length * 2 + 30; // minutes
}

function calculateFare(numStops) {
  // Base fare + per stop
  const baseFare = 10;
  const perStopFare = 2;
  return Math.max(baseFare, baseFare + (numStops * perStopFare));
}

function parseTime(timeString) {
  if (!timeString) return new Date();
  
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

// Run seeder if this file is executed directly
if (require.main === module) {
  seedSimulatorData()
    .then(() => {
      console.log('🎉 Seeding process completed');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Seeding process failed:', error);
      process.exit(1);
    });
}

module.exports = { seedSimulatorData };