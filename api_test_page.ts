import type { NextApiRequest, NextApiResponse } from 'next'
import { setCorsHeaders } from '../../lib/cors'

interface TestResponse {
  success: boolean
  message: string
  timestamp: string
  endpoints: {
    radioData: string
    radioStatus: string
  }
  features: string[]
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<TestResponse>
) {
  // Configurar CORS
  setCorsHeaders(res)

  const baseUrl = `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`

  const response: TestResponse = {
    success: true,
    message: 'Radio Scraper API está funcionando!',
    timestamp: new Date().toISOString(),
    endpoints: {
      radioData: `${baseUrl}/api/radio-data`,
      radioStatus: `${baseUrl}/api/radio-status`
    },
    features: [
      'Scraping em tempo real',
      'Cache inteligente de 30 segundos',
      'Rate limiting (60 req/min)',
      'Tratamento robusto de erros',
      'CORS habilitado',
      'Headers de segurança',
      'Timeout configurável',
      'Logs de debug'
    ]
  }

  res.setHeader('Content-Type', 'application/json')
  res.status(200).json(response)
}