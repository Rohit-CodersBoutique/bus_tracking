const Joi = require('joi');

const updateParams = Joi.object({
  id: Joi.string().hex().length(24).required()
});

const updateBody = Joi.object({
  route: Joi.string().hex().length(24).optional(),
  capacity: Joi.number().integer().min(1).max(200).optional(),
  active: Joi.boolean().optional()
}).min(1); // require at least one field

const traceParams = updateParams;

const traceQuery = Joi.object({
  sinceMs: Joi.number().integer().min(0).optional(),
  limit: Joi.number().integer().min(1).max(2000).optional()
});

module.exports = {
  update: { params: updateParams, body: updateBody },
  trace: { params: traceParams, query: traceQuery }
};
