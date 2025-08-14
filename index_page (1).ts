import { useState, useEffect } from 'react'
import Head from 'next/head'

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

export default function Home() {
  const [radioData, setRadioData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRadioData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/radio-data')
      const data: ApiResponse = await response.json()
      setRadioData(data)
      setError(null)
    } catch (err) {
      setError('Erro ao buscar dados da rádio')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRadioData()
    
    // Atualizar a cada 30 segundos
    const interval = setInterval(fetchRadioData, 30000)
    
    return () => clearInterval(interval)
  }, [])

  return (
    <>
      <Head>
        <title>Radio Scraper API - Dashboard</title>
        <meta name="description" content="API para scraping de dados da rádio em tempo real" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main style={{ 
        fontFamily: 'system-ui, sans-serif', 
        padding: '2rem', 
        maxWidth: '800px', 
        margin: '0 auto',
        backgroundColor: '#f5f5f5',
        minHeight: '100vh'
      }}>
        <h1 style={{ 
          color: '#333', 
          textAlign: 'center', 
          marginBottom: '2rem',
          fontSize: '2.5rem'
        }}>
          🎵 Radio Scraper API
        </h1>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem'
        }}>
          <h2 style={{ color: '#333', marginTop: 0 }}>📻 Status da Rádio</h2>
          
          {loading && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ 
                display: 'inline-block',
                width: '40px',
                height: '40px',
                border: '4px solid #f3f3f3',
                borderTop: '4px solid #007acc',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }} />
              <p>Carregando dados...</p>
              <style jsx>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
            </div>
          )}

          {error && (
            <div style={{
              backgroundColor: '#fee',
              color: '#c33',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #fcc'
            }}>
              ⚠️ {error}
            </div>
          )}

          {radioData && !loading && (
            <div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '1.5rem'
              }}>
                <div style={{
                  backgroundColor: radioData.data.status === 'online' ? '#e8f5e8' : '#fee',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                    {radioData.data.status === 'online' ? '🟢' : '🔴'}
                  </div>
                  <div style={{ fontWeight: 'bold' }}>Status</div>
                  <div style={{ textTransform: 'capitalize' }}>{radioData.data.status}</div>
                </div>

                <div style={{
                  backgroundColor: '#f0f8ff',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎙️</div>
                  <div style={{ fontWeight: 'bold' }}>Locutor</div>
                  <div>{radioData.data.locutor || 'N/A'}</div>
                </div>

                <div style={{
                  backgroundColor: '#fff8e1',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📻</div>
                  <div style={{ fontWeight: 'bold' }}>Programa</div>
                  <div>{radioData.data.programa || 'N/A'}</div>
                </div>

                <div style={{
                  backgroundColor: '#f3e5f5',
                  padding: '1rem',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
                  <div style={{ fontWeight: 'bold' }}>Ouvintes</div>
                  <div>{radioData.data.ouvintes}</div>
                </div>
              </div>

              <div style={{ 
                fontSize: '0.9rem', 
                color: '#666', 
                textAlign: 'center',
                borderTop: '1px solid #eee',
                paddingTop: '1rem'
              }}>
                📅 Última atualização: {new Date(radioData.timestamp).toLocaleString('pt-BR')}
              </div>
            </div>
          )}
        </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ color: '#333', marginTop: 0 }}>🔗 Endpoints da API</h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ color: '#007acc', marginBottom: '0.5rem' }}>GET /api/radio-data</h3>
            <p>Retorna todos os dados da rádio incluindo locutor, programa, ouvintes e status.</p>
            <div style={{
              backgroundColor: '#f8f8f8',
              padding: '1rem',
              borderRadius: '4px',
              fontFamily: 'monospace',
              fontSize: '0.9rem',
              border: '1px solid #ddd'
            }}>
              {window.location.origin}/api/radio-data
            </div>
          </div>

          <div>
            <h3 style={{ color: '#007acc', marginBottom: '0.5rem' }}>GET /api/radio-status</h3>
            <p>Endpoint otimizado que retorna apenas o status online/offline da rádio.</p>
            <div style={{
              backgroundColor: '#f8f8f8',
              padding: '1rem',
              borderRadius: '4px',
              fontFamily: 'monospace',
              fontSize: '0.9rem',
              border: '1px solid #ddd'
            }}>
              {window.location.origin}/api/radio-status
            </div>
          </div>
        </div>

        <div style={{ 
          textAlign: 'center', 
          marginTop: '2rem', 
          color: '#666',
          fontSize: '0.9rem'
        }}>
          <p>⚡ Atualização automática a cada 30 segundos</p>
          <p>🚀 Cache de 30s • Rate limit: 60 req/min</p>
        </div>
      </main>
    </>
  )
}