// backend/validators/authSchemas.js
const Joi = require('joi');

// allow international style like +91 98765 43210, +1-555-555-5555
const phonePattern = /^[+\d][0-9\s\-]{7,20}$/;

const register = Joi.object({
  name: Joi.string().min(2).max(80).required()
    .messages({ 'string.empty': 'Name is required', 'string.min': 'Name too short' }),
  email: Joi.string().email().trim().lowercase().optional()
    .messages({ 'string.email': 'Invalid email format' }),
  phone: Joi.string().trim().pattern(phonePattern).optional()
    .messages({ 'string.pattern.base': 'Phone must be digits, may include +, spaces or -' }),
  password: Joi.string().min(6).max(128).required()
    .messages({ 'string.min': 'Password must be at least 6 characters' })
}).or('email', 'phone') // require at least one of email or phone
  .messages({ 'object.missing': 'Either email or phone is required' });

const login = Joi.object({
  email: Joi.string().email().trim().lowercase().optional()
    .messages({ 'string.email': 'Invalid email format' }),
  phone: Joi.string().trim().pattern(phonePattern).optional()
    .messages({ 'string.pattern.base': 'Phone must be digits, may include +, spaces or -' }),
  password: Joi.string().min(6).max(128).required()
}).xor('email', 'phone') // require exactly one of email or phone
  .messages({ 'object.missing': 'Provide either email or phone to login', 'object.xor': 'Provide exactly one of email or phone' });

module.exports = { register, login };
