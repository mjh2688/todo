# Todo App (Web)

Next.js(App Router, TypeScript, Tailwind CSS) 웹앱 버전. `TodoApp/`(Android 네이티브)과 같은
Supabase 프로젝트를 백엔드로 공유하도록 만들어졌습니다 — 같은 계정으로 로그인하면 두 앱에서
같은 할 일 데이터를 볼 수 있습니다.

## 시작하기

### 1. Supabase 설정
아직 안 하셨다면 `../docs/supabase-setup.md`를 따라 Supabase 프로젝트를 만들고 SQL을 실행하세요.
(Android 앱과 이미 같은 프로젝트를 설정해두셨다면 이 단계는 건너뛰어도 됩니다.)

### 2. 환경 변수 설정
`.env.local.example`을 복사해 `.env.local`로 저장한 뒤 Supabase Project URL/anon key를 채워넣으세요.

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

`.env.local`을 채우지 않으면 화면 상단에 노란색 설정 안내 배너가 표시되고 로그인/데이터 기능이
동작하지 않습니다.

### 3. 로컬 실행

```
npm install
npm run dev
```

http://localhost:3000 에서 확인. `/` 접속 시 로그인 여부에 따라 `/login` 또는 `/tasks`로 자동 이동합니다.

### 4. 빌드

```
npm run build
```

## 기능 범위
Android 앱(TodoApp)의 2차 개발 범위까지 동일하게 구현되어 있습니다.
- 이메일/비밀번호 회원가입·로그인 (Supabase Auth)
- 할 일 CRUD, 우선순위, 카테고리(단일, 자유 텍스트)
- 마감일 + 반복 일정(매일/매주/매달) — 반복 할 일을 완료 체크하면 다음 마감일의 새 할 일을 자동 생성
- 하위 작업(subtask) 체크리스트 (수정 화면에서)
- 검색(제목/설명) + 상태 필터(전체/진행중/완료) + 카테고리 필터
- 다크 모드: 상단 바 버튼으로 시스템/라이트/다크 순환 전환, `localStorage`에 저장

## Android 앱과의 차이
- **마감일 로컬 알림 없음**: Android는 AlarmManager로 기기 알림을 예약하지만, 웹은 별도의 웹 푸시
  인프라(Service Worker + 푸시 서버)가 필요해 이번 범위에서는 구현하지 않았습니다.

## 프로젝트 구조
```
src/
├── app/
│   ├── layout.tsx           ThemeProvider/AuthProvider로 감싸는 루트 레이아웃
│   ├── page.tsx              로그인 상태에 따라 /login 또는 /tasks로 리다이렉트
│   ├── login/, signup/       인증 페이지
│   └── tasks/
│       ├── page.tsx           목록 (검색/필터)
│       ├── new/page.tsx       추가
│       └── [id]/page.tsx      수정 (하위 작업 포함)
├── components/
│   ├── TaskForm.tsx          추가/수정 공용 폼
│   ├── SubtaskList.tsx       하위 작업 체크리스트
│   ├── ThemeToggle.tsx       다크 모드 토글 버튼
│   └── ConfigWarningBanner.tsx  Supabase 미설정 안내 배너
└── lib/
    ├── supabaseClient.ts     Supabase JS 클라이언트
    ├── types.ts               Task/Subtask 타입
    ├── AuthProvider.tsx       인증 상태 컨텍스트
    ├── ThemeProvider.tsx      다크 모드 상태 컨텍스트
    └── recurrence.ts          반복 일정 다음 마감일 계산
```

## 검증 상태
`npm run build`, `npx eslint src` 통과 확인. `npm run dev`로 서버를 띄워 각 라우트(`/`, `/login`,
`/signup`, `/tasks`, `/tasks/new`)가 HTTP 200으로 응답하고 Supabase 미설정 배너가 정상 표시되는 것까지
확인했습니다. 다만 Supabase 프로젝트가 아직 연결되지 않아 실제 로그인/CRUD 동작(브라우저 조작)은
검증하지 못했습니다 — `.env.local` 설정 후 직접 확인해주세요.
