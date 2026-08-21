import app from "./src/app.js";
import mongodbConnection from "./src/config/database.js";
import config from "./src/config/enviornment.js";

const startServer = async () => {
  try {
    await mongodbConnection();
    app.listen(config.port, () => {
      console.log(`server is running on port ${config.port}`.bgMagenta);
    });
  } catch (error) {
    console.error("Server startup failed:", error);

    process.exit(1);
  }
};

// server start
startServer();
