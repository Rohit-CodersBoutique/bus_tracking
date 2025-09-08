const Joi = require('joi');

const registerBody = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  email: Joi.string().email().optional(),
  phone: Joi.string().trim().optional(),
  password: Joi.string().min(6).max(128).required(),
  role: Joi.string().valid('user', 'driver', 'admin').optional()
}).with('email', 'password');

const loginBody = Joi.object({
  email: Joi.string().email(),
  phone: Joi.string().trim(),
  password: Joi.string().min(6).max(128).required()
}).xor('email', 'phone'); // require exactly one of email or phone

module.exports = {
  register: { body: registerBody },
  login: { body: loginBody }
};
