const express = require("express");
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = 3000;
const client = new MongoClient(process.env.MONGO_URI||"mongodb://127.0.0.1:27017");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Returns a clean student object, or null if the input is invalid
function readStudent(body = {}) {
  const name = String(body.name ?? "").trim();
  const age = Number(body.age);
  const department = String(body.department ?? "").trim();
  if (!name || !department || !Number.isInteger(age) || age <= 0) return null;
  return { name, age, department };
}

async function startServer() {
  try {
    await client.connect();
    console.log("MongoDB Connected Successfully!");

    const students = client.db("universityDB").collection("students");

    // Seed Data
    if ((await students.countDocuments()) === 0) {
      await students.insertMany([
        { name: "Ahmed", age: 21, department: "CS" },
        { name: "Mohamed", age: 22, department: "IT" },
        { name: "Ali", age: 20, department: "IS" },
      ]);
      console.log("Seed Data Inserted Successfully!");
    }

    // Read
    app.get("/students", async (req, res) => {
      try {
        res.json(await students.find().toArray());
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error reading students" });
      }
    });

    // Create
    app.post("/students", async (req, res) => {
      try {
        const data = readStudent(req.body);
        if (!data) return res.status(400).json({ message: "Invalid data" });
        const result = await students.insertOne(data);
        res.status(201).json({ _id: result.insertedId, ...data });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
      }
    });

    // Update
    app.patch("/students/:id", async (req, res) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });
        const data = readStudent(req.body);
        if (!data) return res.status(400).json({ message: "Invalid data" });
        const result = await students.updateOne({ _id: new ObjectId(id) }, { $set: data });
        if (!result.matchedCount) return res.status(404).json({ message: "Student not found" });
        res.json({ message: "Updated" });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
      }
    });

    // Delete
    app.delete("/students/:id", async (req, res) => {
      try {
        const { id } = req.params;
        if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });
        const result = await students.deleteOne({ _id: new ObjectId(id) });
        if (!result.deletedCount) return res.status(404).json({ message: "Student not found" });
        res.json({ message: "Deleted" });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
      }
    });

    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (error) {
    console.error("Connection Error:", error);
  }
}

startServer();