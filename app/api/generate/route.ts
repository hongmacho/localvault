import { NextResponse } from 'next/server'
import { generatePassword } from '@/lib/crypto'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const length = Math.min(128, Math.max(8, parseInt(searchParams.get('length') ?? '16', 10)))
  const uppercase = searchParams.get('uppercase') !== 'false'
  const lowercase = searchParams.get('lowercase') !== 'false'
  const numbers = searchParams.get('numbers') !== 'false'
  const symbols = searchParams.get('symbols') === 'true'

  const password = generatePassword({ length, uppercase, lowercase, numbers, symbols })
  return NextResponse.json({ success: true, data: { password } })
}
