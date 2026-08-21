//Named export from various seeder
import { seedPermissions } from "../seeders/permissionSeeder.js";
import { seedRoles } from "../seeders/roleSeeder.js";
import { seedAdmin } from "../seeders/adminSeeder.js";
import mongodbConnection from "../config/database.js";
import mongoose from "mongoose";

// Master seeder

const runSeeder = async () => {
  try {
    //mongodb connection
    await mongodbConnection();

    //run seeder

    await seedPermissions();
    await seedRoles();
    await seedAdmin();
    console.log("Now Database Ready".bgGreen);
  } catch (error) {
    console.error("seeding error", error);

    process.exit(1);
  }
};

//run the runSeeder

runSeeder();
