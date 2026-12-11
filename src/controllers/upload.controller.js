import { uploadEventImage, removeEventImage } from '../services/upload.service.js';

export async function uploadEventImageController(req, res) {
  const { id } = req.validated.params;

  const event = await uploadEventImage(id, req.file, req.user);

  return res.status(200).json(event);
}

export async function removeEventImageController(req, res) {
  const { id } = req.validated.params;

  const event = await removeEventImage(id, req.user);

  return res.status(200).json(event);
}
