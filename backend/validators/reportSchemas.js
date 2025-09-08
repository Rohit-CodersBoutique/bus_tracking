const Joi = require('joi');

const createBody = Joi.object({
  kind: Joi.string().valid('accident', 'crime', 'delay', 'breakdown', 'other').required(),
  description: Joi.string().max(2000).allow('', null),
  severity: Joi.number().integer().min(1).max(5).optional(),
  route: Joi.string().hex().length(24).optional(),
  bus: Joi.string().hex().length(24).optional(),
  stop: Joi.string().hex().length(24).optional(),
  lat: Joi.number().min(-90).max(90).optional(),
  lon: Joi.number().min(-180).max(180).optional(),
  ts: Joi.date().iso().optional()
});

const listActiveQuery = Joi.object({
  route: Joi.string().hex().length(24).optional(),
  bus: Joi.string().hex().length(24).optional(),
  kind: Joi.string().valid('accident', 'crime', 'delay', 'breakdown', 'other').optional()
});

const updateStatusParams = Joi.object({
  id: Joi.string().hex().length(24).required()
});

const updateStatusBody = Joi.object({
  status: Joi.string().valid('OPEN', 'ACK', 'RESOLVED').required()
});

module.exports = {
  create: { body: createBody },
  listActive: { query: listActiveQuery },
  updateStatus: { params: updateStatusParams, body: updateStatusBody }
};
