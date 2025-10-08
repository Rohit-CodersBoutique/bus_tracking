// backend/routes/syncRoutes.js
const express = require('express');
const { seedSimulatorData } = require('../scripts/seedSimulatorData');
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Stop = require('../models/Stop');

const router = express.Router();

// Sync simulator data with main database
router.post('/sync-simulator-data', async (req, res) => {
  try {
    await seedSimulatorData();
    res.json({ 
      success: true, 
      message: 'Simulator data synced successfully' 
    });
  } catch (error) {
    console.error('Sync failed:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to sync simulator data', 
      error: error.message 
    });
  }
});

// Get simulator buses for booking system
router.get('/simulator-buses', async (req, res) => {
  try {
    const buses = await Bus.find({ source: 'simulator' })
      .populate('route')
      .populate('driver');
    
    // Transform for booking system compatibility
    const transformedBuses = buses.map(bus => ({
      id: bus._id,
      busNumber: bus.busNumber,
      busId: bus.licenseNumber,
      route: bus.route ? {
        id: bus.route._id,
        name: bus.route.name,
        startLocation: bus.route.startLocation,
        endLocation: bus.route.endLocation,
        fare: bus.route.fare
      } : null,
      capacity: bus.capacity,
      availableSeats: bus.capacity - (bus.occupiedSeats || 0),
      currentLocation: bus.currentLocation,
      status: bus.currentStatus,
      lastUpdated: bus.lastUpdated,
      driver: bus.driver ? {
        name: bus.driver.name,
        phone: bus.driver.phone
      } : null
    }));
    
    res.json(transformedBuses);
  } catch (error) {
    console.error('Error fetching simulator buses:', error);
    res.status(500).json({ error: 'Failed to fetch simulator buses' });
  }
});

// Get available routes from simulator data
router.get('/simulator-routes', async (req, res) => {
  try {
    const routes = await Route.find({ source: 'simulator' })
      .populate('stops');
    
    const transformedRoutes = routes.map(route => ({
      id: route._id,
      routeId: route.routeId,
      name: route.name,
      startLocation: route.startLocation,
      endLocation: route.endLocation,
      distance: route.distance,
      estimatedTime: route.estimatedTime,
      fare: route.fare,
      polyline: route.polyline,
      stops: route.stops?.map(stop => ({
        id: stop._id,
        stopId: stop.stopId,
        name: stop.name,
        location: stop.location,
        facilities: stop.facilities
      })) || []
    }));
    
    res.json(transformedRoutes);
  } catch (error) {
    console.error('Error fetching simulator routes:', error);
    res.status(500).json({ error: 'Failed to fetch simulator routes' });
  }
});

// Search buses for tracking (single bus search)
router.get('/search-bus/:query', async (req, res) => {
  try {
    const { query } = req.params;
    
    // Search by bus number or license number
    const buses = await Bus.find({
      $and: [
        { source: 'simulator' },
        {
          $or: [
            { busNumber: { $regex: query, $options: 'i' } },
            { licenseNumber: { $regex: query, $options: 'i' } }
          ]
        }
      ]
    })
    .populate('route')
    .populate('driver')
    .limit(10);
    
    const results = buses.map(bus => ({
      id: bus._id,
      busNumber: bus.busNumber,
      busId: bus.licenseNumber,
      route: bus.route ? bus.route.name : 'Unknown Route',
      currentLocation: bus.currentLocation,
      status: bus.currentStatus,
      lastUpdated: bus.lastUpdated,
      driver: bus.driver ? bus.driver.name : 'No Driver Assigned'
    }));
    
    res.json(results);
  } catch (error) {
    console.error('Error searching buses:', error);
    res.status(500).json({ error: 'Failed to search buses' });
  }
});

module.exports = router;