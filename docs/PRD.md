# LocalVault — 로컬 비밀번호 & 시크릿 볼트

## 서비스 개요
완전히 오프라인에서 동작하는 로컬 비밀번호 관리자. 외부 서버 없이 AES-256-GCM으로 암호화하여 로컬 SQLite에 저장.

## 타겟 사용자
- 클라우드 서비스를 신뢰하지 않는 개인 사용자
- 민감한 자격증명을 로컬에만 보관하고 싶은 개발자

## 핵심 기능 (Must-have)
- 마스터 패스워드로 볼트 잠금/해제 (PBKDF2 키 유도)
- 자격증명 CRUD (로그인, 노트 카테고리)
- AES-256-GCM 암호화 (모든 민감 데이터)
- 비밀번호 생성기 (길이, 문자 종류 설정)
- 검색 / 카테고리 필터

## Should-have
- 클립보드 복사 (비밀번호 마스킹)
- 30분 자동 잠금 (세션 TTL)

## 기술 스택
- Next.js 16.2.6 (App Router + webpack)
- Drizzle ORM + better-sqlite3
- Node.js crypto (AES-256-GCM, PBKDF2)
- Tailwind CSS v4
- Jest (단위 + 통합 테스트)
