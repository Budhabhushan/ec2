import "./server.js";

// import express from "express";
// import cors from "cors";
// import { connectToDatabase, collectionName } from "./dbconfig.js";
// import { ObjectId } from "mongodb";
// import jwt from "jsonwebtoken";
// import cookieParser from "cookie-parser";

// const app = express();

// app.use(express.json());

// app.use(
//   cors({
//     origin: "http://localhost:5173",
//     credentials: true,
//   }),
// );
// app.use(cookieParser());

// app.post("/signup", async (req, res) => {
//   const userData = req.body;
//   if (userData.email && userData.password) {
//     const db = await connectToDatabase();
//     const collection = await db.collection("users");
//     const result = await collection.insertOne(userData);
//     if (result) {
//       jwt.sign(userData, "Google", { expiresIn: "5d" }, (error, token) => {
//         res.send({ success: true, message: "Signup Done", token });
//       });
//     }
//   } else {
//     res.send({ success: false, message: "Signup not Done" });
//   }
// });

// app.post("/login", async (req, res) => {
//   const userData = req.body;
//   if (userData.email && userData.password) {
//     const db = await connectToDatabase();
//     const collection = await db.collection("users");
//     const result = await collection.findOne({
//       email: userData.email,
//       password: userData.password,
//     });
//     if (result) {
//       jwt.sign(userData, "Google", { expiresIn: "5d" }, (error, token) => {
//         res.send({ success: true, message: "Login Done", token });
//       });
//     } else {
//       res.send({ success: false, message: "User not found" });
//     }
//   } else {
//     res.send({ success: false, message: "Login not Done" });
//   }
// });

// app.post("/add-task", verifyJWTToken, async (req, res) => {
//   const db = await connectToDatabase();
//   const collection = await db.collection(collectionName);
//   const result = await collection.insertOne(req.body);
//   if (result) {
//     res.send({
//       message: "Task added successfully",
//       success: true,
//       taskData: result,
//     });
//   } else {
//     res.send({ message: "Failed to add task", success: false, taskData: null });
//   }
// });

// app.get("/tasks", verifyJWTToken, async (req, res) => {
//   const db = await connectToDatabase();
//   const collection = await db.collection(collectionName);
//   const result = await collection.find().toArray();
//   if (result) {
//     res.send({
//       message: "Task List",
//       success: true,
//       taskData: result,
//     });
//   } else {
//     res.send({
//       message: "Failed to load task",
//       success: false,
//       taskData: null,
//     });
//   }
// });

// app.get("/tasks/:id", verifyJWTToken, async (req, res) => {
//   const db = await connectToDatabase();
//   const collection = await db.collection(collectionName);
//   const id = req.params.id;
//   const result = await collection.findOne({ _id: new ObjectId(id) });
//   if (result) {
//     res.send({
//       message: "Task featched",
//       success: true,
//       taskData: result,
//     });
//   } else {
//     res.send({
//       message: "Failed to load task",
//       success: false,
//       taskData: null,
//     });
//   }
// });

// app.put("/update-task", verifyJWTToken, async (req, res) => {
//   const db = await connectToDatabase();
//   const collection = await db.collection(collectionName);
//   const { _id, ...fields } = req.body;
//   const update = { $set: fields };
//   console.log(update);
//   const result = await collection.updateOne({ _id: new ObjectId(_id) }, update);
//   if (result) {
//     res.send({
//       message: "Task data update",
//       success: true,
//       taskData: result,
//     });
//   } else {
//     res.send({
//       message: "Failed to load task",
//       success: false,
//       taskData: null,
//     });
//   }
// });

// app.delete("/delete/:id", verifyJWTToken, async (req, res) => {
//   const db = await connectToDatabase();
//   const collection = await db.collection(collectionName);
//   const id = req.params.id;
//   const result = await collection.deleteOne({ _id: new ObjectId(id) });
//   if (result) {
//     res.send({
//       message: "Task deleted",
//       success: true,
//       taskData: result,
//     });
//   } else {
//     res.send({
//       message: "Error try after some time",
//       success: false,
//       taskData: null,
//     });
//   }
// });

// app.delete("/delete-multiple", verifyJWTToken, async (req, res) => {
//   const db = await connectToDatabase();
//   const collection = await db.collection(collectionName);
//   const Ids = req.body;
//   const deleteTaskIds = Ids?.map((item) => new ObjectId(item));
//   console.log(deleteTaskIds);
//   const result = await collection.deleteMany({ _id: { $in: deleteTaskIds } });
//   if (result) {
//     res.send({
//       message: "Task deleted",
//       success: true,
//       result,
//     });
//   } else {
//     res.send({
//       message: "Error try after some time",
//       success: false,
//       taskData: null,
//     });
//   }
// });

// function verifyJWTToken(req, res, next) {
//   const token = req.cookies["token"];
//   jwt.verify(token, "Google", (error, decoded) => {
//     if (error) {
//       return res.send({ message: "Invalid token", success: false });
//     }
//     next();
//   });
// }

// app.listen(3400, () => {
//   console.log("Server is running on port 3400");
// });
