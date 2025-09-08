// middlewares/validate.js
// Lightweight validator middleware using Joi (or any schema with .validate)
module.exports = (schemas = {}) => {
    // schemas: { body?, query?, params? } each is a Joi schema
    return (req, res, next) => {
      try {
        const locations = ['body', 'query', 'params'];
        for (const loc of locations) {
          if (!schemas[loc]) continue;
          const { error, value } = schemas[loc].validate(req[loc], {
            abortEarly: false,
            stripUnknown: true
          });
          if (error) {
            const details = error.details?.map(d => d.message) || [error.message];
            const err = new Error('Validation failed');
            err.status = 400;
            err.details = details;
            throw err;
          }
          req[loc] = value; // assign sanitized values
        }
        next();
      } catch (err) {
        next(err);
      }
    };
  };
  