import Permission from "../models/permissionSchema.js";

const permissionSeeder = [
  {
    name: "user.create",
    module: "user",
    action: "create",
  },
  {
    name: "user.view",
    module: "user",
    action: "view",
  },
  {
    name: "user.update",
    module: "user",
    action: "update",
  },

  {
    name: "user.delete",
    module: "user",
    action: "delete",
  },

  {
    name: "role.create",
    module: "role",
    action: "create",
  },
  {
    name: "role.update",
    module: "role",
    action: "update",
  },
  {
    name: "role.delete",
    module: "role",
    action: "delete",
  },
  {
    name: "permission.assign",
    module: "permission",
    action: "assign",
  },
  {
    name: "document.approve",
    module: "document",
    action: "approve",
  },
  {
    name: "alert.create",
    module: "alert",
    action: "create",
  },
  {
    name: "alert.close",
    module: "alert",
    action: "close",
  },
  {
    name: "report.export",
    module: "report",
    action: "export",
  },
];

export const seedPermissions = async () => {

  for (const permission of permissionSeeder) {
    await Permission.updateOne(
      {
        name: permission.name,
      },
      {
        $set: permission,
      },
      {
        upsert: true,
      },
    );
  }
  console.log("Permission Seeded".bgYellow);
};
