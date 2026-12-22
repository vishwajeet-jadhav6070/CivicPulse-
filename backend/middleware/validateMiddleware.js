const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');
const { removeUploadedFile } = require('../utils/fileUtils');

const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Remove uploaded image if request validation failed
    if (req.file) {
      removeUploadedFile(req.file.filename);
    }

    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return next(new ApiError(400, formattedErrors[0].message, formattedErrors));
  }
  return next();
};

module.exports = validateRequest;
