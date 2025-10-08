const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Emergency = require('../models/Emergency');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/audio');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const originalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `emergency-${timestamp}-${originalName}`);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'), false);
    }
  }
});

// POST /api/emergency/create-with-audio
router.post('/create-with-audio', upload.single('audioRecording'), async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Request file:', req.file ? 'File received' : 'No file');
    console.log('Emergency data raw:', req.body.emergencyData);
    
    const emergencyData = JSON.parse(req.body.emergencyData);
    
    // Create emergency record
    const emergency = new Emergency({
      userId: emergencyData.userId,
      userPhone: emergencyData.passengerPhone,
      serviceId: null,
      type: emergencyData.type,
      category: emergencyData.category,
      priority: emergencyData.priority,
      location: {
        type: 'Point',
        coordinates: emergencyData.coordinates ? 
          [emergencyData.coordinates.lng, emergencyData.coordinates.lat] : [0, 0],
        address: emergencyData.location
      },
      message: emergencyData.message || '',
      busId: emergencyData.busId,
      route: emergencyData.route,
      passengerName: emergencyData.passengerName,
      audioFilePath: req.file ? req.file.path : null,
      audioFileName: req.file ? req.file.filename : null,
      audioSize: req.file ? req.file.size : null,
      audioMimeType: req.file ? req.file.mimetype : null,
      recordingDuration: emergencyData.metadata?.recordingDuration || 0,
      metadata: emergencyData.metadata || {},
      status: 'active',
      responseTime: null,
      assignedOfficer: null,
      createdAt: new Date(emergencyData.timestamp)
    });

    await emergency.save();

    // Emit real-time notification to admin dashboard
    if (req.app && req.app.locals && req.app.locals.io) {
      req.app.locals.io.emit('emergency-alert', {
        id: emergency._id,
        type: emergency.type,
        category: emergency.category,
        priority: emergency.priority,
        location: emergency.location.address,
        coordinates: emergency.location.coordinates,
        passengerName: emergency.passengerName,
        busId: emergency.busId,
        route: emergency.route,
        message: emergency.message,
        hasAudio: !!emergency.audioFilePath,
        audioFileName: emergency.audioFileName,
        timestamp: emergency.createdAt,
        status: emergency.status
      });
    }

    res.json({
      success: true,
      message: 'Emergency alert created successfully',
      data: {
        id: emergency._id,
        type: emergency.type,
        category: emergency.category,
        priority: emergency.priority,
        hasAudio: !!emergency.audioFilePath,
        timestamp: emergency.createdAt
      }
    });

  } catch (error) {
    console.error('Error creating emergency alert:', error);
    
    // Clean up uploaded file if database save failed
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting uploaded file:', unlinkError);
      }
    }
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create emergency alert'
    });
  }
});

// GET /api/emergency/audio/:filename - Serve audio files
router.get('/audio/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '../uploads/audio', filename);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Audio file not found' });
    }
    
    // Set appropriate headers including CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'audio/webm');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
    
  } catch (error) {
    console.error('Error serving audio file:', error);
    res.status(500).json({ error: 'Failed to serve audio file' });
  }
});

// GET /api/emergency/list - Get all emergency alerts (for admin)
router.get('/list', async (req, res) => {
  try {
    const emergencies = await Emergency.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    
    // Format response data
    const formattedEmergencies = emergencies.map(emergency => ({
      id: emergency._id,
      type: emergency.type,
      category: emergency.category,
      priority: emergency.priority,
      status: emergency.status,
      location: emergency.location?.address || emergency.location,
      coordinates: emergency.location?.coordinates,
      passengerName: emergency.passengerName,
      passengerPhone: emergency.userPhone,
      busId: emergency.busId,
      route: emergency.route,
      message: emergency.message,
      hasAudio: !!emergency.audioFilePath,
      audioFileName: emergency.audioFileName,
      audioSize: emergency.audioSize,
      recordingDuration: emergency.recordingDuration,
      timestamp: emergency.createdAt,
      responseTime: emergency.responseTime,
      assignedOfficer: emergency.assignedOfficer,
      metadata: emergency.metadata
    }));
    
    res.json({
      success: true,
      emergencies: formattedEmergencies
    });
    
  } catch (error) {
    console.error('Error fetching emergencies:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch emergency alerts'
    });
  }
});

// PUT /api/emergency/:id/status - Update emergency status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedOfficer, responseTime } = req.body;
    
    const emergency = await Emergency.findByIdAndUpdate(
      id,
      { 
        status, 
        assignedOfficer, 
        responseTime,
        updatedAt: new Date()
      },
      { new: true }
    );
    
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }
    
    // Emit status update to admin dashboard
    if (req.app && req.app.locals && req.app.locals.io) {
      req.app.locals.io.emit('emergency-status-update', {
        id: emergency._id,
        status: emergency.status,
        assignedOfficer: emergency.assignedOfficer,
        responseTime: emergency.responseTime
      });
    }
    
    res.json({
      success: true,
      message: 'Emergency status updated successfully',
      data: emergency
    });
    
  } catch (error) {
    console.error('Error updating emergency status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update emergency status'
    });
  }
});

module.exports = router;