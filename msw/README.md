# MSW (Mock Service Worker) 독립 서버

프론트엔드와 완전히 독립적으로 동작하는 MSW 목 서버입니다.

## 📁 폴더 구조

```
msw/
├── handlers/           # API 핸들러들
│   ├── products.ts    # 상품 API 핸들러
│   ├── auth.ts        # 인증 API 핸들러
│   └── index.ts       # 핸들러 통합
├── browser.ts         # 브라우저용 설정 (선택사항)
├── server.ts          # Node.js 서버용 설정
└── README.md          # 이 파일
```

## 🚀 사용 방법

### 독립 서버로 실행 (권장)

```bash
# MSW 서버만 독립적으로 실행
bun run mock:server

# 또는 포트 지정
MSW_PORT=3001 bun run mock:server
```

서버가 실행되면 프론트엔드에서 `/api/*` 경로로 요청하면 MSW 서버가 응답합니다.

### 테스트에서 사용

```typescript
import { server } from "~/msw/server";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

### 브라우저에서 사용하기 (선택사항)

브라우저에서 직접 서비스 워커로 사용하려면:

1. 워커 파일 생성:

```bash
bunx msw init public/ --save
```

2. `app/entry.client.tsx`에 추가:

```typescript
import { worker } from "~/msw/browser";

if (import.meta.env.DEV) {
  worker.start({ onUnhandledRequest: "bypass" });
}
```

> **참고**: 현재 설정은 독립 서버 방식으로 구성되어 있습니다. 브라우저 방식은 필요시에만 추가 설정하세요.

## 📝 API 엔드포인트

### 상품 API

- `GET /api/products` - 상품 목록 조회
- `GET /api/products/:id` - 상품 상세 조회
- `POST /api/products` - 상품 생성
- `PUT /api/products/:id` - 상품 수정
- `DELETE /api/products/:id` - 상품 삭제

### 인증 API

- `POST /api/auth/login` - 로그인
- `POST /api/auth/register` - 회원가입
- `POST /api/auth/logout` - 로그아웃
- `GET /api/auth/me` - 현재 사용자 정보

## 🔧 핸들러 추가하기

새로운 API를 추가하려면:

1. `handlers/` 폴더에 새 파일 생성 (예: `cart.ts`)
2. HTTP 메서드에 맞는 핸들러 작성
3. `handlers/index.ts`에서 export

예시:

```typescript
// handlers/cart.ts
import { http, HttpResponse } from "msw";

export const cartHandlers = [
  http.get("/api/cart", () => {
    return HttpResponse.json({ items: [] });
  }),
];

// handlers/index.ts
import { cartHandlers } from "./cart";
export const handlers = [...productHandlers, ...authHandlers, ...cartHandlers];
```

## 💡 장점

- ✅ 프론트엔드 코드와 완전히 분리
- ✅ 독립적으로 실행 가능
- ✅ Node.js 서버로 동작 (브라우저 워커 불필요)
- ✅ 테스트에서 재사용 가능
- ✅ 실제 API와 동일한 구조
- ✅ FSD 아키텍처와 독립적으로 관리

## 🎯 프론트엔드 연동

프론트엔드에서는 환경변수로 API URL을 설정하여 MSW 서버를 사용합니다:

```typescript
// .env
VITE_API_URL=http://localhost:3001

// entities/product/model/api.ts
const API_URL = import.meta.env.VITE_API_URL || '/api';

export async function getProducts() {
  const response = await fetch(`${API_URL}/products`);
  return response.json();
}
```

## ⚠️ 참고사항

- `browser.ts`의 TypeScript 에러는 MSW v2 타입 정의 이슈로, 런타임에는 정상 작동합니다.
- 독립 서버 방식을 사용하면 브라우저 서비스 워커 설정이 불필요합니다.
- 필요시 브라우저 방식으로 전환 가능합니다.
