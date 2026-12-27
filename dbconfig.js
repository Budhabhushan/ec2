import { MongoClient } from "mongodb";

export const dbName = "node-project";
export const collectionName = "todos";
// export const collectionName = "todos";
let client;
let connection;

export const connectToDatabase = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured");
  }

  client ??= new MongoClient(process.env.MONGO_URI);
  connection ??= client.connect().catch((error) => {
    connection = undefined;
    throw error;
  });
  console.log(connection);
  await connection;
  return client.db(dbName);
};
