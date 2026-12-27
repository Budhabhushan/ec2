import express from "express";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { collectionName, connectToDatabase } from "../../dbconfig.js";

const router = express.Router();
const jwtSecret = process.env.JWT_SECRET || "Google";

router.post("/signup", async (req, res) => {
  const { email, password, ...profile } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const db = await connectToDatabase();
  const users = db.collection("users");
  if (await users.findOne({ email })) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  await users.insertOne({ ...profile, email, password });
  const token = jwt.sign({ email }, jwtSecret, { expiresIn: "5d" });
  return res.status(201).json({
    success: true,
    message: "Signup Done",
    token,
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const db = await connectToDatabase();
  const user = await db.collection("users").findOne({ email, password });
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User not found",
    });
  }

  const token = jwt.sign({ email }, jwtSecret, { expiresIn: "5d" });
  return res.json({ success: true, message: "Login Done", token });
});

router.post("/add-task", verifyJWTToken, async (req, res) => {
  const task = req.body ?? {};
  if (!task.title) {
    return res
      .status(400)
      .json({ success: false, message: "Title is required" });
  }

  const db = await connectToDatabase();
  const result = await db.collection(collectionName).insertOne(task);
  return res.status(201).json({
    message: "Task added successfully",
    success: true,
    taskData: { ...task, _id: result.insertedId },
  });
});

router.get("/tasks", verifyJWTToken, async (req, res) => {
  const db = await connectToDatabase();
  const taskData = await db.collection(collectionName).find().toArray();
  return res.json({ message: "Task List", success: true, taskData });
});

router.get("/tasks/:id", verifyJWTToken, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid task id" });
  }

  const db = await connectToDatabase();
  const taskData = await db
    .collection(collectionName)
    .findOne({ _id: new ObjectId(req.params.id) });
  if (!taskData) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  return res.json({ message: "Task fetched", success: true, taskData });
});

router.put("/update-task", verifyJWTToken, async (req, res) => {
  const { _id, title, description } = req.body ?? {};
  if (!ObjectId.isValid(_id)) {
    return res.status(400).json({ success: false, message: "Invalid task id" });
  }

  const fields = {};
  if (title !== undefined) fields.title = title;
  if (description !== undefined) fields.description = description;
  if (Object.keys(fields).length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "No task fields provided" });
  }

  const db = await connectToDatabase();
  const result = await db
    .collection(collectionName)
    .updateOne({ _id: new ObjectId(_id) }, { $set: fields });
  if (result.matchedCount === 0) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  return res.json({
    message: "Task data updated",
    success: true,
    taskData: result,
  });
});

router.delete("/delete/:id", verifyJWTToken, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid task id" });
  }

  const db = await connectToDatabase();
  const result = await db
    .collection(collectionName)
    .deleteOne({ _id: new ObjectId(req.params.id) });
  if (result.deletedCount === 0) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  return res.json({ message: "Task deleted", success: true, taskData: result });
});

router.delete("/delete-multiple", verifyJWTToken, async (req, res) => {
  const ids = req.body;
  if (!Array.isArray(ids) || ids.some((id) => !ObjectId.isValid(id))) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid task ids" });
  }

  const db = await connectToDatabase();
  const result = await db.collection(collectionName).deleteMany({
    _id: { $in: ids.map((id) => new ObjectId(id)) },
  });
  return res.json({ message: "Tasks deleted", success: true, result });
});

function verifyJWTToken(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Authentication required" });
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    return next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Invalid token" });
  }
}

export default router;
