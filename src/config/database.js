import mongoose from "mongoose";
import config from "./enviornment.js";
import colors from "colors";

const mongodbConnection = async () => {
  try {
    await mongoose.connect(config.mongo_uri);
    console.log("database connected successfully".bgCyan);
  } catch (error) {
    console.error("connection error".bgRed, error);
    throw error;
  }
};

export default mongodbConnection;
