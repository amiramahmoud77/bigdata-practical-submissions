const express = require("express");
const router = express.Router();

const Student = require("../models/Student");

// ==========================
// READ - عرض جميع الطلاب
// ==========================

router.get("/", async (req, res) => {
  try {
    const students = await Student.find();

    res.status(200).json(students);

  } catch (error) {
    res.status(500).json({
      message: "Error getting students",
      error: error.message
    });
  }
});

// ==========================
// CREATE - إضافة طالب جديد
// ==========================

router.post("/", async (req, res) => {
  try {
    const { name, email, age, major } = req.body;

    if (!name || !email || age === undefined || !major) {
      return res.status(400).json({
        message: "Please fill in all fields"
      });
    }

    const newStudent = new Student({
      name,
      email,
      age,
      major
    });

    const savedStudent = await newStudent.save();

    res.status(201).json({
      message: "Student added successfully",
      student: savedStudent
    });

  } catch (error) {
    res.status(400).json({
      message: "Error adding student",
      error: error.message
    });
  }
});

// ==========================
// UPDATE - تعديل بيانات طالب
// ==========================

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!Student.db.base.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid student ID"
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      req.body,
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json({
      message: "Student updated successfully",
      student: updatedStudent
    });

  } catch (error) {
    res.status(400).json({
      message: "Error updating student",
      error: error.message
    });
  }
});

// ==========================
// DELETE - حذف طالب
// ==========================

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!Student.db.base.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid student ID"
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json({
      message: "Student deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Error deleting student",
      error: error.message
    });
  }
});

module.exports = router;