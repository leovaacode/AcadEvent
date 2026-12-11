import { register, login } from '../services/auth.service.js';

export async function registerController(req, res) {
  const user = await register(req.validated.body);

  return res.status(201).json(user);
}

export async function loginController(req, res) {
  const result = await login(req.validated.body);

  return res.status(200).json(result);
}
