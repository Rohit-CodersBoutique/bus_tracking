const Joi = require('joi');

const nearbyQuery = Joi.object({
  lat: Joi.number().min(-90).max(90).required(),
  lon: Joi.number().min(-180).max(180).required(),
  radius: Joi.number().positive().max(5000).default(800) // meters
});

const getByIdParams = Joi.object({
  id: Joi.string().hex().length(24).required()
});

const etasParams = getByIdParams;

const etasQuery = Joi.object({
  routeId: Joi.string().hex().length(24).optional()
});

module.exports = {
  nearby: { query: nearbyQuery },
  getById: { params: getByIdParams },
  getETAs: { params: etasParams, query: etasQuery }
};
