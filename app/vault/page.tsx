'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CATEGORIES, type Category } from '@/lib/utils'

interface CredentialItem {
  id: string
  category: string
  name: string
  username: string
  url: string
  password: string
  notes: string
  updatedAt: number
}

export default function VaultPage() {
  const router = useRouter()
  const [status, setStatus] = useState<{ initialized: boolean; unlocked: boolean } | null>(null)
  const [credentials, setCredentials] = useState<CredentialItem[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set())
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/vault/status')
      .then((r) => r.json())
      .then((d) => {
        setStatus(d.data)
        if (!d.data.initialized) router.push('/vault/setup')
        else if (!d.data.unlocked) router.push('/vault/unlock')
        else loadCredentials()
      })
  }, [router])

  async function loadCredentials() {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    const res = await fetch(`/api/credentials?${params}`)
    const d = await res.json()
    if (d.success) setCredentials(d.data)
  }

  useEffect(() => {
    if (status?.unlocked) loadCredentials()
  }, [search, category, status])

  async function handleLock() {
    await fetch('/api/vault/lock', { method: 'POST' })
    router.push('/vault/unlock')
  }

  async function handleDelete(id: string) {
    if (!confirm('삭제하시겠습니까?')) return
    await fetch(`/api/credentials/${id}`, { method: 'DELETE' })
    setCredentials((prev) => prev.filter((c) => c.id !== id))
  }

  async function copyToClipboard(text: string, id: string) {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  function togglePasswordVisibility(id: string) {
    setVisiblePasswords((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  if (!status) return <div className="flex items-center justify-center min-h-screen text-gray-400">로딩 중...</div>

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-indigo-400">🔐 LocalVault</h1>
        <div className="flex gap-2">
          <button onClick={() => router.push('/vault/new')} className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded text-sm font-medium">+ 추가</button>
          <button onClick={handleLock} className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-sm">잠금</button>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category | '')}
          className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
        >
          <option value="">전체</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {credentials.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-3">🗝️</p>
          <p>저장된 자격증명이 없습니다</p>
        </div>
      ) : (
        <div className="space-y-3">
          {credentials.map((cred) => (
            <div key={cred.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="text-xs bg-indigo-900 text-indigo-300 px-2 py-0.5 rounded mr-2">{cred.category}</span>
                  <span className="font-medium">{cred.name}</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => router.push(`/vault/${cred.id}/edit`)} className="text-gray-400 hover:text-white text-xs px-2 py-1 bg-gray-700 rounded">편집</button>
                  <button onClick={() => handleDelete(cred.id)} className="text-red-400 hover:text-red-300 text-xs px-2 py-1 bg-gray-700 rounded">삭제</button>
                </div>
              </div>
              {cred.username && (
                <div className="flex items-center gap-2 text-sm text-gray-300 mb-1">
                  <span className="text-gray-500 w-16 text-xs">사용자명</span>
                  <span className="flex-1 font-mono">{cred.username}</span>
                  <button onClick={() => copyToClipboard(cred.username, `u-${cred.id}`)} className="text-xs text-indigo-400 hover:text-indigo-300">
                    {copiedId === `u-${cred.id}` ? '✓' : '복사'}
                  </button>
                </div>
              )}
              {cred.password && (
                <div className="flex items-center gap-2 text-sm text-gray-300 mb-1">
                  <span className="text-gray-500 w-16 text-xs">비밀번호</span>
                  <span className="flex-1 font-mono">
                    {visiblePasswords.has(cred.id) ? cred.password : '••••••••'}
                  </span>
                  <button onClick={() => togglePasswordVisibility(cred.id)} className="text-xs text-gray-400 hover:text-gray-300">
                    {visiblePasswords.has(cred.id) ? '숨김' : '표시'}
                  </button>
                  <button onClick={() => copyToClipboard(cred.password, `p-${cred.id}`)} className="text-xs text-indigo-400 hover:text-indigo-300">
                    {copiedId === `p-${cred.id}` ? '✓' : '복사'}
                  </button>
                </div>
              )}
              {cred.url && (
                <div className="text-xs text-gray-500 mt-1 truncate">{cred.url}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
