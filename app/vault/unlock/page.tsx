'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function UnlockPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await fetch('/api/vault/unlock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ masterPassword: password }) })
    const d = await res.json()
    setLoading(false)
    if (d.success) router.push('/vault')
    else setError(d.error === 'Invalid master password' ? '잘못된 마스터 패스워드입니다' : d.error)
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-sm bg-gray-900 rounded-xl p-8 border border-gray-800">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🔒</div>
          <h1 className="text-xl font-bold">볼트 잠금 해제</h1>
          <p className="text-sm text-gray-400 mt-1">마스터 패스워드를 입력하세요</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
            placeholder="마스터 패스워드"
            autoFocus
            required
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2 rounded font-medium">
            {loading ? '확인 중...' : '잠금 해제'}
          </button>
        </form>
      </div>
    </div>
  )
}
