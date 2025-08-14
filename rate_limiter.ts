import type { NextApiRequest, NextApiResponse } from 'next'
import NodeCache from 'node-cache'

// Cache para rate limiting com TTL de 1 minuto
const rateLimitCache = new NodeCache({ stdTTL: 60 })

interface RateLimitResult {
  success: boolean
  remaining?: number
  resetTime?: number
}

export async function rateLimit(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<RateLimitResult> {
  // Obter IP do cliente
  const ip = getClientIP(req)
  
  // Chave única para o IP
  const key = `rate_limit_${ip}`
  
  // Obter contagem atual
  const current = rateLimitCache.get<number>(key) || 0
  const limit = 60 // 60 requests por minuto
  
  if (current >= limit) {
    // Rate limit excedido
    res.setHeader('X-RateLimit-Limit', limit.toString())
    res.setHeader('X-RateLimit-Remaining', '0')
    res.setHeader('X-RateLimit-Reset', (Date.now() + 60000).toString())
    
    return { success: false }
  }
  
  // Incrementar contador
  rateLimitCache.set(key, current + 1)
  
  // Definir headers de rate limit
  const remaining = limit - current - 1
  res.setHeader('X-RateLimit-Limit', limit.toString())
  res.setHeader('X-RateLimit-Remaining', remaining.toString())
  res.setHeader('X-RateLimit-Reset', (Date.now() + 60000).toString())
  
  return { 
    success: true, 
    remaining,
    resetTime: Date.now() + 60000
  }
}

function getClientIP(req: NextApiRequest): string {
  // Verificar headers de proxy
  const forwarded = req.headers['x-forwarded-for']
  const realIP = req.headers['x-real-ip']
  
  if (forwarded) {
    // Pode conter múltiplos IPs, pegar o primeiro
    const ips = Array.isArray(forwarded) ? forwarded[0] : forwarded
    return ips.split(',')[0].trim()
  }
  
  if (realIP) {
    return Array.isArray(realIP) ? realIP[0] : realIP
  }
  
  // Fallback para IP da conexão
  return req.socket.remoteAddress || 'unknown'
}