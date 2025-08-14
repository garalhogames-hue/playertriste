import type { NextApiRequest, NextApiResponse } from 'next'
import { setCorsHeaders } from '../../lib/cors'

interface HealthResponse {
  status: 'ok' | 'error'
  timestamp: string
  uptime: string
  version: string
  checks: {
    api: boolean
    cache: boolean
    rateLimit: boolean
  }
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<HealthResponse>
) {
  // Configurar CORS
  setCorsHeaders(res)

  const uptime = process.uptime()
  const uptimeString = `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`

  const healthCheck: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: uptimeString,
    version: '1.0.0',
    checks: {
      api: true,
      cache: true,
      rateLimit: true
    }
  }

  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
  res.status(200).json(healthCheck)
}