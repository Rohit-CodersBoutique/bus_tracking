const fs = require('fs');
const FormData = require('form-data');

async function testEmergencySubmission() {
  try {
    // Create test emergency data
    const emergencyData = {
      category: 'medical',
      type: 'Medical Emergency',
      priority: 'critical',
      location: 'Test Location - Lat: 20.8397, Lng: 85.0916',
      coordinates: { lat: 20.8397, lng: 85.0916 },
      message: 'Test emergency alert with audio recording',
      timestamp: new Date().toISOString(),
      busId: 'TEST-BUS-001',
      route: 'Test Route',
      passengerPhone: '+91-98765-43210',
      passengerName: 'Test User',
      userId: 'test-user-123',
      hasAudio: true,
      audioSize: 1024,
      audioType: 'audio/webm',
      metadata: {
        urgencyLevel: 'critical',
        deviceInfo: 'Test Device',
        recordingDuration: 15
      }
    };

    console.log('Testing emergency submission...');
    console.log('Emergency data:', JSON.stringify(emergencyData, null, 2));
    
    // Create FormData
    const formData = new FormData();
    formData.append('emergencyData', JSON.stringify(emergencyData));
    
    // Create a dummy audio file for testing
    const dummyAudio = Buffer.from('dummy audio content');
    formData.append('audioRecording', dummyAudio, 'test-audio.webm');

    // Submit to backend
    const response = await fetch('http://localhost:5002/api/emergency/create-with-audio', {
      method: 'POST',
      body: formData
    });

    console.log('Response status:', response.status);
    console.log('Response statusText:', response.statusText);
    
    const responseText = await response.text();
    console.log('Response body:', responseText);

    if (response.ok) {
      console.log('✅ Emergency submission successful!');
    } else {
      console.log('❌ Emergency submission failed');
    }

  } catch (error) {
    console.error('❌ Error testing emergency submission:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Also test the list endpoint
async function testEmergencyList() {
  try {
    console.log('\nTesting emergency list endpoint...');
    
    const response = await fetch('http://localhost:5002/api/emergency/list');
    console.log('List response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Emergency list retrieved successfully!');
      console.log('Number of emergencies:', data.emergencies ? data.emergencies.length : 0);
      if (data.emergencies && data.emergencies.length > 0) {
        console.log('Latest emergency:', JSON.stringify(data.emergencies[0], null, 2));
      }
    } else {
      const errorText = await response.text();
      console.log('❌ Emergency list failed:', errorText);
    }
  } catch (error) {
    console.error('❌ Error testing emergency list:', error.message);
  }
}

// Run tests
testEmergencySubmission().then(() => {
  return testEmergencyList();
}).catch(console.error);