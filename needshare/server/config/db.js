import mongoose from "mongoose";

/**
 * Connect to MongoDB Atlas using Mongoose.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri || uri.includes("<username>") || uri.includes("<password>")) {
    throw new Error(
      "MONGO_URI is missing or still uses placeholder credentials. Update needshare/server/.env with your MongoDB Atlas connection string."
    );
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
};

export default connectDB;
