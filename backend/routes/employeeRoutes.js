const express = require("express");
const auth = require("../middleware/auth");
const upload = require("../middleware/uploadMiddleware");

const {
  getEmployees,
  searchEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee
} = require("../controllers/employeeController");

const {
  createValidation,
  updateValidation,
  idValidation,
  deleteValidation
} = require("../validators/employeeValidators");

const router = express.Router();

// All employee routes require JWT authentication
router.use(auth);

// Get all employees
router.get("/employees", getEmployees);

// Search employees
// Must be placed before /employees/:eid
router.get("/employees/search", searchEmployees);

// Create an employee with an optional profile picture
router.post(
  "/employees",
  upload.single("profile_picture"),
  createValidation,
  createEmployee
);

// Get a specific employee
router.get(
  "/employees/:eid",
  idValidation,
  getEmployeeById
);

// Update an employee with an optional profile picture
router.put(
  "/employees/:eid",
  upload.single("profile_picture"),
  [...idValidation.slice(0, -1), ...updateValidation],
  updateEmployee
);

// Delete an employee using a query parameter
router.delete(
  "/employees",
  deleteValidation,
  deleteEmployee
);

module.exports = router;