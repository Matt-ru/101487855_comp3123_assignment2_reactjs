const Employee = require("../models/Employee");

const {
  saveProfilePicture,
  deleteProfilePicture
} = require("../utils/imageStorage");

const logger = require("../utils/logger");

// Safely escape special regular expression characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Safely clean up an uploaded picture
const cleanupPicture = async (picturePath) => {
  try {
    await deleteProfilePicture(picturePath);
  } catch (error) {
    logger.error("Profile picture cleanup failed");
  }
};

// GET all employees belonging to the logged-in user
const getEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({
      user: req.user._id
    });

    res.status(200).json({
      status: true,
      employees
    });
  } catch (error) {
    next(error);
  }
};

// GET search employees by department and/or position
const searchEmployees = async (req, res, next) => {
  try {
    const { department, position } = req.query;

    const filter = {
      user: req.user._id
    };

    if (department !== undefined) {
      if (
        typeof department !== "string" ||
        !department.trim() ||
        department.length > 100
      ) {
        return res.status(400).json({
          status: false,
          message: "Invalid department search value"
        });
      }

      filter.department = {
        $regex: escapeRegex(department.trim()),
        $options: "i"
      };
    }

    if (position !== undefined) {
      if (
        typeof position !== "string" ||
        !position.trim() ||
        position.length > 100
      ) {
        return res.status(400).json({
          status: false,
          message: "Invalid position search value"
        });
      }

      filter.position = {
        $regex: escapeRegex(position.trim()),
        $options: "i"
      };
    }

    if (department === undefined && position === undefined) {
      return res.status(400).json({
        status: false,
        message: "Provide a department or position to search"
      });
    }

    const employees = await Employee.find(filter);

    res.status(200).json({
      status: true,
      employees
    });
  } catch (error) {
    next(error);
  }
};

// POST create an employee
const createEmployee = async (req, res, next) => {
  let picturePath = null;

  try {
    if (req.file) {
      picturePath = await saveProfilePicture(req.file);
    }

    const employee = await Employee.create({
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      email: req.body.email,
      position: req.body.position,
      salary: req.body.salary,
      date_of_joining: req.body.date_of_joining,
      department: req.body.department,
      profile_picture: picturePath,
      user: req.user._id
    });

    res.status(201).json({
      status: true,
      message: "Employee created successfully",
      employee
    });
  } catch (error) {
    await cleanupPicture(picturePath);
    next(error);
  }
};

// GET a specific employee
const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({
      _id: req.params.eid,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        status: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      status: true,
      employee
    });
  } catch (error) {
    next(error);
  }
};

// PUT update an employee
const updateEmployee = async (req, res, next) => {
  let newPicturePath = null;

  try {
    const existingEmployee = await Employee.findOne({
      _id: req.params.eid,
      user: req.user._id
    });

    if (!existingEmployee) {
      return res.status(404).json({
        status: false,
        message: "Employee not found"
      });
    }

    const allowedFields = [
      "first_name",
      "last_name",
      "email",
      "position",
      "salary",
      "date_of_joining",
      "department"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.file) {
      newPicturePath = await saveProfilePicture(req.file);
      updates.profile_picture = newPicturePath;
    }

    const previousEmployee = await Employee.findOneAndUpdate(
      {
        _id: req.params.eid,
        user: req.user._id
      },
      { $set: updates },
      {
        new: false,
        runValidators: true
      }
    );

    if (!previousEmployee) {
      await cleanupPicture(newPicturePath);

      return res.status(404).json({
        status: false,
        message: "Employee not found"
      });
    }

    // Database update succeeded
    const pictureReplaced = Boolean(newPicturePath);
    newPicturePath = null;

    // Remove the previous picture after a successful update
    if (pictureReplaced) {
      await cleanupPicture(previousEmployee.profile_picture);
    }

    const employee = await Employee.findOne({
      _id: req.params.eid,
      user: req.user._id
    });

    res.status(200).json({
      status: true,
      message: "Employee updated successfully",
      employee
    });
  } catch (error) {
    await cleanupPicture(newPicturePath);
    next(error);
  }
};

// DELETE employee using query parameter
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOneAndDelete({
      _id: req.query.eid,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        status: false,
        message: "Employee not found"
      });
    }

    await cleanupPicture(employee.profile_picture);

    // 201 is required by the assignment
    res.status(201).json({
      status: true,
      message: "Employee deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  searchEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee
};