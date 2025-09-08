const Joi = require('joi');

const createBody = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  code: Joi.string().max(40).optional(),
  city: Joi.string().max(60).optional(),
  polyline: Joi.string().optional(),
  color: Joi.string().pattern(/^#?[0-9a-fA-F]{6}$/).optional(),
  stopIds: Joi.array().items(Joi.string().hex().length(24)).default([])
});

const getByIdParams = Joi.object({
  id: Joi.string().hex().length(24).required()
});

module.exports = {
  create: { body: createBody },
  getById: { params: getByIdParams }
};
