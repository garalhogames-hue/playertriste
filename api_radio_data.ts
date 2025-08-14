import type { NextApiRequest, NextApiResponse } from 'next'
import axios from 'axios'
import * as cheerio from 'cheerio'
import NodeCache from 'node-cache'
import { rateLimit } from '../../lib/rate-limiter'
import { setCorsHeaders } from '../../lib/cors'

// Cache com TTL de 30 segundos
const cache = new NodeCache({ stdTTL: 30 })

interface RadioData {
  locutor: string
  programa: string
  ouvintes: number
  status: 'online' | 'offline'
}

interface ApiResponse {
  success: boolean
  timestamp: string
  data: RadioData
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  // Configurar CORS
  setCorsHeaders(res)
  
  // Verificar rate limiting
  const rateLimitResult = await rateLimit(req, res)
  if (!rateLimitResult.success) {
    return res.status(429).json({
      success: false,
      timestamp: new Date().toISOString(),
      data: { locutor: '', programa: '', ouvintes: 0, status: 'offline' },
      error: 'Rate limit exceeded. Maximum 60 requests per minute.'
    })
  }

  // Verificar cache
  const cacheKey = 'radio-data'
  const cachedData = cache.get<RadioData>(cacheKey)
  
  if (cachedData) {
    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: cachedData
    })
  }

  try {
    // Fazer scraping do site
    const response = await axios.get('https://vinihp.truesecurity.com.br/', {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    })

    const $ = cheerio.load(response.data)
    
    // Extrair dados dos elementos
    const locutor = $('#locutorver').text().trim() || 'Radio Habblive'
    const programa = $('#programaver').text().trim() || 'Hlive Hits'
    const ouvintesText = $('#unicosver').text().trim()
    const ouvintes = parseInt(ouvintesText) || 0

    const radioData: RadioData = {
      locutor,
      programa,
      ouvintes,
      status: 'online'
    }

    // Salvar no cache
    cache.set(cacheKey, radioData)

    // Configurar headers de cache
    res.setHeader('Cache-Control', 'public, max-age=30')
    res.setHeader('Content-Type', 'application/json')

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: radioData
    })

  } catch (error) {
    console.error('Erro ao fazer scraping:', error)
    
    const offlineData: RadioData = {
      locutor: '',
      programa: '',
      ouvintes: 0,
      status: 'offline'
    }

    return res.status(500).json({
      success: false,
      timestamp: new Date().toISOString(),
      data: offlineData,
      error: 'Site indisponível'
    })
  }
}