import mongoose from "mongoose";
import bcrypt from "bcrypt";

const apiKeySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    key: {
      type: String,
      required: true,
      unique: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    keyId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    
  },
  {
    timestamps: true,
  }
);
apiKeySchema.pre("save", async function () {
  if (!this.isModified("key")) return;

  this.key = await bcrypt.hash(this.key, 12);
});

export const ApiKey = mongoose.model("ApiKey", apiKeySchema);