// Test if emergencyRoutes can be required
try {
  const emergencyRoutes = require('./routes/emergencyRoutes');
  console.log('✅ Emergency routes loaded successfully');
  console.log('Routes object type:', typeof emergencyRoutes);
  console.log('Routes object:', Object.getOwnPropertyNames(emergencyRoutes));
} catch (error) {
  console.error('❌ Error loading emergency routes:', error.message);
  console.error('Stack:', error.stack);
}