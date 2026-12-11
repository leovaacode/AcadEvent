import {
  issueCertificate,
  listMyCertificates,
  validateCertificate,
} from '../services/certificate.service.js';

export async function issueCertificateController(req, res) {
  const { id } = req.validated.params;

  const certificate = await issueCertificate(id, req.user);

  return res.status(201).json(certificate);
}

export async function myCertificatesController(req, res) {
  const certificates = await listMyCertificates(req.user.id);

  return res.status(200).json(certificates);
}

export async function validateCertificateController(req, res) {
  const { code } = req.validated.params;

  const certificate = await validateCertificate(code);

  return res.status(200).json(certificate);
}
