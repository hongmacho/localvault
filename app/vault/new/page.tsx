'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CATEGORIES, type Category } from '@/lib/utils'

export default function NewCredentialPage() {
  const router = useRouter()
  const [form, setForm] = useState({ category: 'Login' as Category, name: '', username: '', password: '', url: '', notes: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function generatePassword() {
    setGenerating(true)
    const res = await fetch('/api/generate?length=16&uppercase=true&lowercase=true&numbers=true&symbols=false')
    const d = await res.json()
    setGenerating(false)
    if (d.success) update('password', d.data.password)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) { setError('이름을 입력하세요'); return }
    setLoading(true)
    const res = await fetch('/api/credentials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const d = await res.json()
    setLoading(false)
    if (d.success) router.push('/vault')
    else setError(d.error)
  }

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-white">←</button>
        <h1 className="text-xl font-bold">새 자격증명</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div>
          <label className="block text-sm text-gray-400 mb-1">카테고리</label>
          <select value={form.category} onChange={(e) => update('category', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 focus:outline-none focus:border-indigo-500">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">이름 *</label>
          <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 focus:outline-none focus:border-indigo-500" placeholder="예: Gmail" required />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">사용자명 / 이메일</label>
          <input type="text" value={form.username} onChange={(e) => update('username', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">비밀번호</label>
          <div className="flex gap-2">
            <input type="text" value={form.password} onChange={(e) => update('password', e.target.value)} className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 font-mono focus:outline-none focus:border-indigo-500" />
            <button type="button" onClick={generatePassword} disabled={generating} className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded text-sm whitespace-nowrap">
              {generating ? '...' : '생성'}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">URL</label>
          <input type="text" value={form.url} onChange={(e) => update('url', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 focus:outline-none focus:border-indigo-500" placeholder="https://" />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">노트</label>
          <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 focus:outline-none focus:border-indigo-500 resize-none" />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2 rounded font-medium">
          {loading ? '저장 중...' : '저장'}
        </button>
      </form>
    </div>
  )
}
