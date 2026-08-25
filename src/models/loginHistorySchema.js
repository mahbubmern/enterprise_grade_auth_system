import mongoose from "mongoose";

const loginHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["success", "failed", "locked", "inactive", "unverified"],
      required: true,
    },

    loginTime: {
      type: Date,
      default: Date.now,
      index: true,
    },

    ipAddress: {
      type: String,
    },

    userAgent: {
      type: String,
    },

    browser: {
      type: String,
    },

    operatingSystem: {
      type: String,
    },

    failureReason: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

loginHistorySchema.index({
  userId: 1,
  loginTime: -1,
});

export default mongoose.model("LoginHistory", loginHistorySchema);
