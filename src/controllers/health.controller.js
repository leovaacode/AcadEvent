import { getApiInfo, getHealthStatus } from '../services/health.service.js';

export function apiInfoController(_req, res) {
  const data = getApiInfo();

  return res.status(200).json(data);
}

export function healthController(_req, res) {
  const data = getHealthStatus();

  return res.status(200).json(data);
}
