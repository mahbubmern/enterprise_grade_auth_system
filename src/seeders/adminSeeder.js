import bcrypt from "bcrypt";
import User from "../models/userSchema.js";
//admin seeder

const admin = {
  firstName: "System",
  lastName: "Administrator",
  email: "admin@company.com",
  password: "123456",
  
};

//password hashing so that password should not store plain text in database

admin.password = await bcrypt.hash(admin.password, 12);

export const seedAdmin = async () => {
  await User.updateOne(
    { email: admin.email },

    { $set: admin },
    { upsert: true },
  );
};
