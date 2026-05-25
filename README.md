# localvault — 로컬 패스워드 & 시크릿 볼트

> Offline-first password manager that stores all credentials locally, encrypted with AES-256-GCM.

## Features

- Master password setup with PBKDF2 key derivation (100,000 iterations)
- AES-256-GCM encryption for all stored credentials
- In-memory session management with auto-expiry (30 min)
- Category filtering: Login, Note, Card, Identity
- Full-text search across name, username, and URL
- Built-in secure password generator
- Copy-to-clipboard for usernames and passwords
- Works fully offline — no network required

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Database | SQLite via better-sqlite3 |
| ORM | Drizzle ORM |
| Styling | Tailwind CSS |
| Validation | Zod |
| Crypto | Node.js built-in `crypto` |

## Getting Started

### Prerequisites

- Node.js 20+

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Tests

```bash
npm test
npm run test:coverage
```

## Security Model

- Master password is never stored — only a HMAC-SHA256 hash of the derived key
- All credential data is encrypted before writing to SQLite
- Session key lives in memory only; cleared on lock or server restart
- Cookie is `httpOnly` + `sameSite: strict`

## License

MIT
