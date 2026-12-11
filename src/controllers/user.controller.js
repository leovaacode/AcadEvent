import { getUserProfile, listUsers, changeUserRole } from '../services/user.service.js';

export async function profileController(req, res) {
  const user = await getUserProfile(req.user.id);

  return res.status(200).json(user);
}

export async function listUsersController(_req, res) {
  const users = await listUsers();

  return res.status(200).json(users);
}

export async function updateRoleController(req, res) {
  const { id } = req.validated.params;
  const { role } = req.validated.body;

  const user = await changeUserRole(id, role, req.user.id);

  return res.status(200).json(user);
}
