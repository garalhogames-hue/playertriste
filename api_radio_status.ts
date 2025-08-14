import type { NextApiRequest, NextApiResponse } from 'next'
import axios from 'axios'
import NodeCache from 'node-cache'
import { rateLimit } from '../../lib/rate-limiter'
import { setCorsHeaders } from '../../lib/cors'

// Cache com TTL de 15 segundos (mais rápido para status)
const statusCache = new NodeCache({ stdTTL: 15 })

interface StatusResponse {
  success: boolean
  timestamp: string
  data: {
    status: 'online' | 'offline'
  }
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<StatusResponse>
) {
  // Configurar CORS
  setCorsHeaders(res)
  
  // Verificar rate limiting
  const rateLimitResult = await rateLimit(req, res)
  if (!rateLimitResult.success) {
    return res.status(429).json({
      success: false,
      timestamp: new Date().toISOString(),
      data: { status: 'offline' },
      error: 'Rate limit exceeded. Maximum 60 requests per minute.'
    })
  }

  // Verificar cache
  const cacheKey = 'radio-status'
  const cachedStatus = statusCache.get<'online' | 'offline'>(cacheKey)
  
  if (cachedStatus) {
    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: { status: cachedStatus }
    })
  }

  try {
    // Fazer uma requisição HEAD mais rápida para verificar status
    const response = await axios.head('https://vinihp.truesecurity.com.br/', {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })

    const status = response.status === 200 ? 'online' : 'offline'
    
    // Salvar no cache
    statusCache.set(cacheKey, status)

    // Configurar headers de cache
    res.setHeader('Cache-Control', 'public, max-age=15')
    res.setHeader('Content-Type', 'application/json')

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: { status }
    })

  } catch (error) {
    console.error('Erro ao verificar status:', error)
    
    // Salvar status offline no cache
    statusCache.set(cacheKey, 'offline')

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: { status: 'offline' }
    })
  }
}