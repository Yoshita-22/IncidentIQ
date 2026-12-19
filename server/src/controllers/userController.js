import User from "../models/User.js";

export async function listEngineers(_req, res) {
  const engineers = await User.find({ role: "Engineer" }).sort({ name: 1 });
  res.json(
    engineers.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
    }))
  );
}
