import app from "./src/app.js";
import mongodbConnection from "./src/config/database.js";
import config from "./src/config/enviornment.js";

const startServer = async () => {
  await mongodbConnection();
  app.listen(config.port, () => {
    console.log(`server is running on port ${config.port}`.bgMagenta);
  });
};
// server start
startServer();
