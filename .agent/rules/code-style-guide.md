---
trigger: always_on
---

# 프로젝트

- **기술 스택:** React, Remix, TypeScript, Tailwind CSS, Zustand, React Query
- **스타일:** 함수형 프로그래밍, 선언적 코드, 엄격한 TypeScript

---

# 좋은 코드 4가지 기준

> "좋은 프론트엔드 코드는 변경하기 쉬운 코드입니다."

## 1. 가독성 (Readability)

### A. 맥락 줄이기

**1) 같이 실행되지 않는 코드 분리**

```typescript
// ❌ 나쁨: 두 가지 권한 로직 혼재
function SubmitButton() {
  const isViewer = useRole() === "viewer";
  return isViewer ? <TextButton disabled>Submit</TextButton> : <Button type="submit">Submit</Button>;
}

// ✅ 좋음: 컴포넌트 분리
function SubmitButton() {
  return useRole() === "viewer" ? <ViewerSubmitButton /> : <AdminSubmitButton />;
}
```

**2) 구현 상세 추상화**

```typescript
// ✅ Remix: 인증 로직 유틸리티로 추상화
// app/utils/auth.server.ts
export async function requireGuest(request: Request) {
  const session = await getSession(request);
  if (session) throw redirect("/home");
}

// app/routes/login.tsx
export async function loader({ request }) {
  await requireGuest(request); // 의도 명확
  return json({});
}
```

**3) 책임 분리**

```typescript
// ❌ 나쁨: 모든 파라미터를 한 곳에서
export function usePageState() {
  const [searchParams, setSearchParams] = useSearchParams();
  const cardId = searchParams.get("cardId");
  const dateFrom = searchParams.get("dateFrom");
  // ...
}

// ✅ 좋음: 개별 책임으로 분리
export function useCardIdParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  return [
    searchParams.get("cardId"),
    (id) => {
      /* ... */
    },
  ] as const;
}
```

### B. 이름 붙이기

```typescript
// ❌ 복잡한 조건
if (
  products.filter((p) =>
    p.categories.some(
      (c) => c.id === target.id && p.prices.some((pr) => pr >= min)
    )
  )
) {
}

// ✅ 의미 있는 변수명
const matchedProducts = products.filter((product) => {
  const isSameCategory = product.categories.some(
    (c) => c.id === targetCategory.id
  );
  const isPriceInRange = product.prices.some(
    (p) => p >= minPrice && p <= maxPrice
  );
  return isSameCategory && isPriceInRange;
});

// ✅ 매직 넘버에 이름
const ANIMATION_DELAY_MS = 300;
await delay(ANIMATION_DELAY_MS);
```

### C. 위에서 아래로 읽히게

```typescript
// ❌ 시선 이동 많음
const policy = getPolicyByRole(user.role); // POLICY_SET 확인 필요

// ✅ 바로 파악 가능
switch (user.role) {
  case "admin": return <Button disabled={false}>Invite</Button>;
  case "viewer": return <Button disabled={true}>Invite</Button>;
}

// ✅ 범위 비교 (왼쪽→오른쪽)
80 <= score && score <= 100 // Good
```

---

## 2. 예측 가능성 (Predictability)

### A. 명확한 네이밍

```typescript
// ❌ 모호함
import { http } from "./http";

// ✅ 명확함
import { httpService } from "./httpService";
```

### B. 반환 타입 통일

```typescript
// ✅ 모두 Query 객체 반환
function useUser() { return useQuery(...); }
function useServerTime() { return useQuery(...); }
```

### C. Remix: loader/action 책임 분리

```typescript
// ✅ loader는 조회만
export async function loader({ request }: LoaderFunctionArgs) {
  const products = await getProducts();
  return json({ products });
}

// ✅ action은 mutation만
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  await createProduct(formData);
  return redirect("/products");
}
```

---

## 3. 응집도 (Cohesion)

### A. FSD 아키텍처 구조

**계층** (위→아래로만 의존):

1. **app/**: 전역 설정 및 라우트
   - `root.tsx`: 전역 레이아웃
   - `routes/`: Remix 라우팅 (조합만 수행)
2. **widgets/**: 독립적 UI 블록 (Header, Sidebar)
3. **features/**: 비즈니스 기능 (auth-login, add-to-cart)
4. **entities/**: 도메인 데이터+UI (user, product)
5. **shared/**: 공용 코드 (ui-kit, lib, api)

**핵심 규칙:**

- 단방향 의존성 (상위→하위만)
- Public API: `index.ts`로만 노출
- 슬라이스 간 격리

```text
app/
  root.tsx
  routes/
    _index.tsx          # /
    products.$id.tsx    # /products/:id
widgets/
  header/
features/
  add-to-cart/
entities/
  product/
    model/              # 타입, API
    ui/                 # ProductCard
shared/
  ui/                   # Button, Input
```

### B. Remix 라우트 작성 원칙

```typescript
// ✅ 좋음: 라우트는 조합만
// app/routes/products.$id.tsx
export async function loader({ params }: LoaderFunctionArgs) {
  const product = await getProduct(params.id!);
  return json({ product });
}

export default function ProductPage() {
  const { product } = useLoaderData<typeof loader>();
  return <ProductDetail product={product} />;
}

// ❌ 나쁨: 라우트에 로직 구현
export default function ProductPage() {
  const [isLiked, setIsLiked] = useState(false);
  // ... 복잡한 로직 ...
}
```

### C. loader에서 병렬 페칭

```typescript
// ✅ 관련 데이터 한 곳에서 병렬 처리
export async function loader({ params }: LoaderFunctionArgs) {
  const [product, related, reviews] = await Promise.all([
    getProduct(params.id),
    getRelatedProducts(params.id),
    getReviews(params.id),
  ]);
  return json({ product, related, reviews });
}
```

### D. 폼 검증 응집

```typescript
// ✅ 검증 로직을 action에 응집
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");

  if (!email || !isEmail(email)) {
    return json({ error: "유효한 이메일" }, { status: 400 });
  }

  await createUser({ email });
  return redirect("/success");
}

export default function SignupPage() {
  const actionData = useActionData<typeof action>();
  return (
    <Form method="post">
      <input name="email" type="email" />
      {actionData?.error && <p>{actionData.error}</p>}
      <button type="submit">가입</button>
    </Form>
  );
}
```

---

## 4. 결합도 (Coupling)

### A. 책임 쪼개기

거대한 `usePageState` 대신 `useCardId`, `useDateRange` 등으로 분리

### B. 중복 허용

무리한 DRY보다 독립성 유지. 로직이 다르면 중복 허용.

### C. Props Drilling 제거

```tsx
// ❌ Props 전달
<ItemEditBody items={items} />

// ✅ Composition
<ItemEditBody>
  <ItemEditList items={items} />
</ItemEditBody>

// ✅ Context API 사용
```

### D. useLoaderData 결합도 관리

```typescript
// ❌ 전체 데이터 전달
const data = useLoaderData<typeof loader>();
<ProductHeader data={data} />

// ✅ 필요한 데이터만
const { product, reviews } = useLoaderData<typeof loader>();
<ProductHeader product={product} />
<ProductBody product={product} reviews={reviews} />
```

---

## Remix 특화 가이드

### 1. Server-Only 코드

```typescript
// ✅ .server.ts 확장자로 클라이언트 번들 제외
// app/utils/auth.server.ts
export const sessionStorage = createCookieSessionStorage({
  cookie: { name: "__session", secrets: [process.env.SESSION_SECRET] },
});
```

### 2. 타입 안전성

```typescript
export async function loader() {
  return json({ user: { name: "John", age: 30 } });
}

export default function Page() {
  const { user } = useLoaderData<typeof loader>(); // ✅ 자동 타입 추론
}
```

### 3. 에러 바운더리

```typescript
export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return <div><h1>{error.status} {error.statusText}</h1></div>;
  }
  return <div>예상치 못한 에러</div>;
}
```

---

## 요약

1. **가독성**: 맥락 줄이기, 명확한 이름, 위→아래 읽기
2. **예측 가능성**: loader=조회, action=변경
3. **응집도**: FSD 구조, loader 병렬 페칭, 검증 로직 응집
4. **결합도**: 책임 분리, 필요한 데이터만 전달, 중복 허용

**Remix 철학: 웹 표준 + 서버 적극 활용**
