import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
      index: true,
    },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      required: true,
      enum: [
        "created",
        "assigned",
        "severity_changed",
        "status_changed",
        "updated",
        "note",
        "resolved",
      ],
    },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("ActivityLog", activityLogSchema);
