import Role from "../models/roleSchema.js";
import Permission from "../models/permissionSchema.js";

export const seedRoles = async () => {
  const permissions = await Permission.find();

  await Role.updateOne(
    { name: "Super Admin" },
    {
      $set: {
        name: "Super Admin",
        description: "System Owner",
        isSystem: true,
        permissions: permissions.map((item) => item._id),
      },
    },
    { upsert: true },
  );

  // default user role seeder
  //   await Role.updateOne(
  //   { name: "user" },
  //   {
  //     $set: {
  //       name: "user",
  //       description: "Default application user",
  //       isSystem: false,
  //       permissions: [],
  //     },
  //   },
  //   { upsert: true },
  // );
};
