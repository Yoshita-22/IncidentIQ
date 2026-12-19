import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import { publicUser } from "../utils/serialize.js";

export async function login(req, res) {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email and password are required" });
  }

  const user = await User.findOne({
    email: String(email).toLowerCase().trim(),
  });
  const valid = user
    ? await bcrypt.compare(String(password), user.passwordHash)
    : false;

  if (!valid) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ token: signToken(user), user: publicUser(user) });
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
