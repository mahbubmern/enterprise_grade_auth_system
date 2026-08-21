import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    isSystem: {
      type: Boolean,
      default: false,
    },
    permissions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Permission",
      },
    ],
  },
  { timestamps: true },
);

// statics method for Find by Role Name

roleSchema.statics.findByName = function (name) {
  return this.findOne({ name });
};

// instance method for permission searching on that role

roleSchema.methods.hasPermission = function (permission) {
  return this.permissions.some((item) => item.name === permission);
};

export default mongoose.model("Role", roleSchema);
