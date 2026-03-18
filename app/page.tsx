'use client'

import './globals.css'
import { useState, useRef, useEffect, useCallback } from 'react'

const PASSWORD = 'YUKICHI'
const PW_LENGTH = 7

// --- 花火パーティクル ---
interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  alpha: number
  radius: number
  color: string
  gravity: number
  decay: number
  trail: { x: number; y: number }[]
}

const COLORS = [
  '#00ffcc', '#ff00aa', '#ffee00', '#00aaff',
  '#ff6600', '#aa00ff', '#00ff66', '#ffffff',
]

function createParticle(x: number, y: number, color: string): Particle {
  const angle = Math.random() * Math.PI * 2
  const speed = Math.random() * 9 + 2
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    alpha: 1,
    radius: Math.random() * 3 + 1,
    color,
    gravity: 0.12,
    decay: Math.random() * 0.015 + 0.008,
    trail: [],
  }
}

export default function Home() {
  const [team, setTeam] = useState('')
  const [pwChars, setPwChars] = useState<string[]>(Array(PW_LENGTH).fill(''))
  const [errorMsg, setErrorMsg] = useState('')
  const [showError, setShowError] = useState(false)
  const [showGoal, setShowGoal] = useState(false)
  const [showRestoreText, setShowRestoreText] = useState(false)
  const [showResetBtn, setShowResetBtn] = useState(false)
  const [shakeBoxes, setShakeBoxes] = useState(false)

  const boxRefs = useRef<(HTMLInputElement | null)[]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animIdRef = useRef<number>(0)

  // 花火ループ
  const animLoop = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = 'rgba(0,0,0,0.18)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    particlesRef.current = particlesRef.current.filter(p => p.alpha > 0)
    for (const p of particlesRef.current) {
      p.trail.push({ x: p.x, y: p.y })
      if (p.trail.length > 6) p.trail.shift()
      p.vy += p.gravity
      p.x += p.vx
      p.y += p.vy
      p.alpha -= p.decay
      p.vx *= 0.98

      for (let i = 0; i < p.trail.length; i++) {
        const t = p.trail[i]
        const a = (i / p.trail.length) * p.alpha * 0.4
        const hex = Math.floor(a * 255).toString(16).padStart(2, '0')
        ctx.beginPath()
        ctx.arc(t.x, t.y, p.radius * 0.6, 0, Math.PI * 2)
        ctx.fillStyle = p.color + hex
        ctx.fill()
      }
      const hex = Math.floor(p.alpha * 255).toString(16).padStart(2, '0')
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
      ctx.fillStyle = p.color + hex
      ctx.fill()
    }

    animIdRef.current = requestAnimationFrame(animLoop)
  }, [])

  const burst = useCallback((x: number, y: number) => {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]
    const count = 80 + Math.floor(Math.random() * 40)
    for (let i = 0; i < count; i++) {
      particlesRef.current.push(createParticle(x, y, color))
    }
  }, [])

  const startFireworks = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    setTimeout(() => burst(canvas.width / 2, canvas.height / 2), 100)
    setTimeout(() => burst(canvas.width / 2, canvas.height / 2), 400)

    let count = 0
    const interval = setInterval(() => {
      const x = canvas.width * (0.15 + Math.random() * 0.7)
      const y = canvas.height * (0.1 + Math.random() * 0.6)
      burst(x, y)
      count++
      if (count > 30) clearInterval(interval)
    }, 300)

    animLoop()
  }, [burst, animLoop])

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth
        canvasRef.current.height = window.innerHeight
      }
    }
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animIdRef.current)
    }
  }, [])

  // リセット処理
  const handleReset = useCallback(() => {
    cancelAnimationFrame(animIdRef.current)
    particlesRef.current = []
    // canvasをクリア
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    setShowGoal(false)
    setShowRestoreText(false)
    setShowResetBtn(false)
    setTeam('')
    setPwChars(Array(PW_LENGTH).fill(''))
    setShowError(false)
    setErrorMsg('')
    // フォーカスを班名入力欄へ
    setTimeout(() => boxRefs.current[0]?.focus(), 100)
  }, [])

  // パスワードボックス操作
  const handlePwInput = (i: number, val: string) => {
    const clean = val.replace(/[^a-zA-Z]/g, '').slice(-1).toUpperCase()
    const next = [...pwChars]
    next[i] = clean
    setPwChars(next)
    setShowError(false)
    if (clean && i < PW_LENGTH - 1) {
      boxRefs.current[i + 1]?.focus()
    }
  }

  const handlePwKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pwChars[i] && i > 0) {
      const next = [...pwChars]
      next[i - 1] = ''
      setPwChars(next)
      boxRefs.current[i - 1]?.focus()
    }
  }

  const handlePwPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, PW_LENGTH)
    const next = Array(PW_LENGTH).fill('')
    for (let i = 0; i < text.length; i++) next[i] = text[i]
    setPwChars(next)
    const focusIdx = Math.min(text.length, PW_LENGTH - 1)
    boxRefs.current[focusIdx]?.focus()
  }

  // 送信処理
  const handleSubmit = async () => {
    const pw = pwChars.join('')
    if (pw.length < PW_LENGTH) {
      setErrorMsg('7文字すべて入力してください')
      setShowError(true)
      return
    }

    if (pw.toUpperCase() === PASSWORD) {
      setShowError(false)
      // APIへ記録
      try {
        await fetch('/api/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ team: team || '未入力', answer: pw }),
        })
      } catch {
        // 記録失敗してもゴール表示は続行
      }
      setShowGoal(true)
      startFireworks()
      setTimeout(() => setShowRestoreText(true), 800)
      setTimeout(() => setShowResetBtn(true), 3500)
    } else {
      setErrorMsg('ACCESS DENIED — コードが正しくありません')
      setShowError(true)
      setShakeBoxes(true)
      setTimeout(() => setShakeBoxes(false), 600)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <>
      {/* メインフォーム */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
        }}
        onKeyDown={handleKeyDown}
      >
        <div style={{ width: '100%', maxWidth: 520 }}>
          {/* ヘッダー */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              fontFamily: "'VT323', monospace",
              fontSize: '1rem',
              color: 'var(--primary)',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              opacity: 0.7,
              marginBottom: 8,
            }}>
              ▶ MISSION FINAL STAGE
            </div>
            <h1 style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: 'clamp(1.2rem, 4vw, 1.6rem)',
              fontWeight: 900,
              color: 'var(--text)',
              letterSpacing: '0.15em',
              textShadow: '0 0 20px rgba(0,255,204,0.4)',
              lineHeight: 1.4,
            }}>
              SYSTEM RECOVERY<br />TERMINAL
              <span style={{
                display: 'inline-block',
                width: 10,
                height: '1.2em',
                background: 'var(--primary)',
                marginLeft: 4,
                verticalAlign: 'middle',
                animation: 'blink 1s step-end infinite',
              }} />
            </h1>
          </div>

          {/* パネル */}
          <div style={{
            background: 'var(--panel)',
            border: '1px solid var(--border)',
            borderRadius: 4,
            padding: 'clamp(24px, 5vw, 40px)',
            position: 'relative',
            boxShadow: '0 0 40px rgba(0,255,204,0.06), inset 0 0 40px rgba(0,0,0,0.4)',
          }}>
            {/* コーナー装飾 */}
            {(['tl','tr','bl','br'] as const).map(pos => (
              <div key={pos} style={{
                position: 'absolute',
                width: 14, height: 14,
                borderColor: 'var(--primary)',
                borderStyle: 'solid',
                opacity: 0.6,
                ...(pos === 'tl' ? { top: 6, left: 6, borderWidth: '2px 0 0 2px' } :
                    pos === 'tr' ? { top: 6, right: 6, borderWidth: '2px 2px 0 0' } :
                    pos === 'bl' ? { bottom: 6, left: 6, borderWidth: '0 0 2px 2px' } :
                    { bottom: 6, right: 6, borderWidth: '0 2px 2px 0' }),
              }} />
            ))}

            {/* 班番号 */}
            <div style={{ marginBottom: 24 }}>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                letterSpacing: '0.25em',
                color: 'var(--primary)',
                marginBottom: 8,
                textTransform: 'uppercase',
                fontFamily: "'Share Tech Mono', monospace",
              }}>
                ▶ TEAM ID / 班番号
              </label>
              <input
                type="text"
                value={team}
                onChange={e => setTeam(e.target.value)}
                placeholder="例: 第3班"
                autoComplete="off"
                style={{
                  width: '100%',
                  background: 'rgba(0,255,204,0.04)',
                  border: '1px solid var(--border)',
                  borderRadius: 2,
                  color: 'var(--text)',
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: '1rem',
                  padding: '10px 14px',
                  outline: 'none',
                  letterSpacing: '0.1em',
                  boxSizing: 'border-box',
                }}
                onFocus={e => {
                  e.target.style.borderColor = 'var(--primary)'
                  e.target.style.boxShadow = 'var(--glow)'
                }}
                onBlur={e => {
                  e.target.style.borderColor = 'var(--border)'
                  e.target.style.boxShadow = 'none'
                }}
              />
            </div>

            {/* パスワードボックス */}
            <div style={{ marginBottom: 24 }}>
              <label style={{
                display: 'block',
                fontSize: '0.75rem',
                letterSpacing: '0.25em',
                color: 'var(--primary)',
                marginBottom: 8,
                textTransform: 'uppercase',
                fontFamily: "'Share Tech Mono', monospace",
              }}>
                ▶ ACCESS CODE / アクセスコード
              </label>
              <div style={{
                display: 'flex',
                gap: 'clamp(4px, 1.5vw, 8px)',
                justifyContent: 'center',
              }}>
                {pwChars.map((ch, i) => (
                  <input
                    key={i}
                    ref={el => { boxRefs.current[i] = el }}
                    type="text"
                    maxLength={1}
                    value={ch}
                    onChange={e => handlePwInput(i, e.target.value)}
                    onKeyDown={e => handlePwKeyDown(i, e)}
                    onPaste={handlePwPaste}
                    autoComplete="off"
                    style={{
                      width: 'clamp(36px, 11vw, 52px)',
                      height: 'clamp(44px, 12vw, 60px)',
                      textAlign: 'center',
                      fontFamily: "'Orbitron', sans-serif",
                      fontSize: 'clamp(1.1rem, 3.5vw, 1.5rem)',
                      fontWeight: 700,
                      background: shakeBoxes ? 'rgba(255,68,102,0.08)' : 'rgba(0,255,204,0.04)',
                      border: `1px solid ${shakeBoxes ? 'var(--error)' : ch ? 'rgba(0,255,204,0.5)' : 'var(--border)'}`,
                      borderRadius: 2,
                      color: 'var(--primary)',
                      outline: 'none',
                      textTransform: 'uppercase',
                      caretColor: 'var(--primary)',
                      transition: 'border-color 0.2s, background 0.2s',
                      animation: shakeBoxes ? 'shake 0.4s ease' : 'none',
                    }}
                    onFocus={e => {
                      if (!shakeBoxes) {
                        e.target.style.borderColor = 'var(--primary)'
                        e.target.style.boxShadow = 'var(--glow)'
                        e.target.style.background = 'rgba(0,255,204,0.08)'
                      }
                    }}
                    onBlur={e => {
                      if (!shakeBoxes) {
                        e.target.style.borderColor = ch ? 'rgba(0,255,204,0.5)' : 'var(--border)'
                        e.target.style.boxShadow = 'none'
                        e.target.style.background = 'rgba(0,255,204,0.04)'
                      }
                    }}
                  />
                ))}
              </div>
            </div>

            {/* 送信ボタン */}
            <button
              onClick={handleSubmit}
              style={{
                width: '100%',
                padding: '14px',
                background: 'transparent',
                border: '1px solid var(--primary)',
                borderRadius: 2,
                color: 'var(--primary)',
                fontFamily: "'Orbitron', sans-serif",
                fontSize: '0.9rem',
                fontWeight: 700,
                letterSpacing: '0.3em',
                cursor: 'pointer',
                textTransform: 'uppercase',
                marginTop: 8,
                transition: 'background 0.2s, box-shadow 0.2s',
              }}
              onMouseEnter={e => {
                (e.target as HTMLButtonElement).style.background = 'rgba(0,255,204,0.1)'
                ;(e.target as HTMLButtonElement).style.boxShadow = 'var(--glow)'
              }}
              onMouseLeave={e => {
                (e.target as HTMLButtonElement).style.background = 'transparent'
                ;(e.target as HTMLButtonElement).style.boxShadow = 'none'
              }}
            >
              ▶&nbsp;&nbsp;EXECUTE&nbsp;&nbsp;◀
            </button>

            {/* エラーメッセージ */}
            {showError && (
              <div style={{
                marginTop: 16,
                padding: '10px 14px',
                border: '1px solid var(--error)',
                borderRadius: 2,
                background: 'rgba(255,68,102,0.08)',
                color: 'var(--error)',
                fontSize: '0.8rem',
                letterSpacing: '0.15em',
                textAlign: 'center',
                fontFamily: "'Share Tech Mono', monospace",
                animation: 'fadeIn 0.3s ease',
              }}>
                ⚠ {errorMsg}
              </div>
            )}
          </div>

          {/* ステータスバー */}
          <div style={{
            marginTop: 20,
            fontSize: '0.65rem',
            color: 'rgba(200,216,232,0.3)',
            letterSpacing: '0.15em',
            textAlign: 'center',
            fontFamily: "'Share Tech Mono', monospace",
          }}>
            <span style={{
              display: 'inline-block',
              width: 6, height: 6,
              borderRadius: '50%',
              background: 'var(--primary)',
              marginRight: 6,
              verticalAlign: 'middle',
              animation: 'pulse 2s ease-in-out infinite',
            }} />
            SECURE CONNECTION ESTABLISHED &nbsp;|&nbsp; AWAITING INPUT
          </div>
        </div>
      </main>

      {/* 花火キャンバス */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 50,
          pointerEvents: 'none',
          display: showGoal ? 'block' : 'none',
        }}
      />

      {/* ゴール画面 */}
      {showGoal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          background: 'rgba(0,0,0,0.92)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 0,
        }}>
          <div style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 'clamp(4rem, 18vw, 10rem)',
            fontWeight: 900,
            color: '#fff',
            letterSpacing: '0.15em',
            textShadow: '0 0 20px #00ffcc, 0 0 60px #00ffcc, 0 0 120px #00ffcc88',
            animation: 'goalPulse 1.5s ease-in-out infinite alternate',
            zIndex: 10,
            lineHeight: 1,
          }}>
            GOAL
          </div>

          {showRestoreText && (
            <div style={{
              fontFamily: "'VT323', monospace",
              fontSize: 'clamp(1.3rem, 4.5vw, 2.2rem)',
              color: 'var(--primary)',
              letterSpacing: '0.15em',
              marginTop: 32,
              textAlign: 'center',
              padding: '0 20px',
              animation: 'typewriter 2.5s steps(22) forwards',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              borderRight: '2px solid var(--primary)',
              width: 0,
              maxWidth: '90vw',
            }}>
              病院のシステムが完全復帰しました
            </div>
          )}

          {/* リセットボタン */}
          {showResetBtn && (
            <button
              onClick={handleReset}
              style={{
                marginTop: 48,
                padding: '12px 36px',
                background: 'transparent',
                border: '1px solid rgba(0,255,204,0.5)',
                borderRadius: 2,
                color: 'rgba(0,255,204,0.7)',
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: '0.85rem',
                letterSpacing: '0.25em',
                cursor: 'pointer',
                textTransform: 'uppercase',
                transition: 'all 0.2s',
                animation: 'fadeIn 0.6s ease',
                zIndex: 110,
              }}
              onMouseEnter={e => {
                const btn = e.target as HTMLButtonElement
                btn.style.background = 'rgba(0,255,204,0.1)'
                btn.style.borderColor = 'var(--primary)'
                btn.style.color = 'var(--primary)'
                btn.style.boxShadow = 'var(--glow)'
              }}
              onMouseLeave={e => {
                const btn = e.target as HTMLButtonElement
                btn.style.background = 'transparent'
                btn.style.borderColor = 'rgba(0,255,204,0.5)'
                btn.style.color = 'rgba(0,255,204,0.7)'
                btn.style.boxShadow = 'none'
              }}
            >
              ↩ RETURN TO TERMINAL
            </button>
          )}
        </div>
      )}

      <style>{`
        @keyframes blink {
          50% { opacity: 0; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes goalPulse {
          from { text-shadow: 0 0 20px #00ffcc, 0 0 60px #00ffcc, 0 0 120px #00ffcc88; }
          to   { text-shadow: 0 0 40px #00ffcc, 0 0 100px #00ffcc, 0 0 200px #00ffccaa, 0 0 300px #00ffcc44; }
        }
        @keyframes typewriter {
          to { width: 100%; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </>
  )
}
