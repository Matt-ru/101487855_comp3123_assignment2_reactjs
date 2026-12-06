const { body, param, query, validationResult } = require("express-validator");

const employeeFields = () => [
  body("first_name")
    .isString().trim().isLength({ min: 1, max: 50 }),

  body("last_name")
    .isString().trim().isLength({ min: 1, max: 50 }),

  body("email")
    .isString().bail().isEmail().normalizeEmail(),

  body("position")
    .isString().trim().isLength({ min: 1, max: 100 }),

  body("salary")
    .isFloat({ gt: 0 })
    .withMessage("Salary must be positive")
    .toFloat(),

  body("date_of_joining")
    .isISO8601({ strict: true })
    .withMessage("Invalid date"),

  body("department")
    .isString().trim().isLength({ min: 1, max: 100 })
];

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: false,
      message: "Validation failed",
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
};

// All employee fields are required when creating
const createValidation = [
  ...employeeFields(),
  validate
];

// Employee fields are optional when updating
const updateValidation = [
  ...employeeFields().map(chain => chain.optional()),
  validate
];

// Validate employee ID from URL parameter
const idValidation = [
  param("eid").isMongoId().withMessage("Invalid employee ID"),
  validate
];

// Validate employee ID from query parameter
const deleteValidation = [
  query("eid").isMongoId().withMessage("Invalid employee ID"),
  validate
];

module.exports = {
  createValidation,
  updateValidation,
  idValidation,
  deleteValidation
};