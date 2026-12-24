const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// قراءة البيانات القادمة من الصفحة
app.use(express.json());

// تشغيل ملفات الواجهة
app.use(express.static(path.join(__dirname, "public")));

// استدعاء Routes
const studentRoutes = require("./routes/studentRoutes");
app.use("/api/students", studentRoutes);

// الاتصال بقاعدة البيانات وتشغيل السيرفر
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected Successfully");

    // First data: only when the collection is empty
    const Student = require("./models/Student");
    if ((await Student.countDocuments()) === 0) {
      await Student.insertMany([
        { name: "Ahmed Ali", email: "ahmed@example.com", age: 21, major: "Computer Science" },
        { name: "Sara Hassan", email: "sara@example.com", age: 22, major: "Information Systems" },
        { name: "Omar Adel", email: "omar@example.com", age: 20, major: "Big Data" }
      ]);
      console.log("First data added");
    }

    app.listen(process.env.PORT || 3000, () => {
      console.log("Server is running on http://localhost:3000");
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });