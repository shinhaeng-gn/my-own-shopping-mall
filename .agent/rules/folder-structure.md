---
trigger: always_on
---

# FSD 아키텍처 엄격 준수 규칙

이 프로젝트는 **Feature-Sliced Design (FSD)** 방법론을 **엄격히** 따릅니다.
모든 파일 생성, 수정, 이동 시 반드시 이 규칙을 준수해야 합니다.

## 계층(Layers) 구조

**위에서 아래로만 의존 가능** (하위 → 상위 의존 절대 금지)

```
app/              # 레벨 1: 애플리케이션 진입점
  ├─ root.tsx     # 전역 레이아웃, Providers
  └─ routes/      # Remix 파일 기반 라우팅
      ├─ _index.tsx
      ├─ products._index.tsx
      └─ products.$id.tsx

widgets/          # 레벨 2: 독립적 UI 블록
  ├─ header/
  ├─ sidebar/
  └─ product-list/

features/         # 레벨 3: 비즈니스 기능
  ├─ auth-login/
  ├─ add-to-cart/
  └─ product-search/

entities/         # 레벨 4: 도메인 엔티티
  ├─ product/
  │   ├─ model/   # API, 타입, 스토어
  │   └─ ui/      # ProductCard 등 순수 UI
  └─ user/
      ├─ model/
      └─ ui/

shared/           # 레벨 5: 공용 코드
  ├─ ui/          # Button, Input 등
  ├─ lib/         # 유틸리티
  └─ api/         # HTTP 클라이언트
```

## 절대 규칙 (위반 시 즉시 수정)

### 1. 의존성 방향 규칙

**✅ 허용:**

- app → widgets, features, entities, shared
- widgets → features, entities, shared
- features → entities, shared
- entities → shared
- shared → 외부 라이브러리만

**❌ 금지:**

- shared → entities (하위가 상위를 import)
- entities → features (하위가 상위를 import)
- features 간 직접 import (같은 레벨 간 의존)

### 2. Public API 규칙

**각 슬라이스(폴더)는 반드시 `index.ts`로만 노출**

```typescript
// ✅ 올바른 import
import { ProductCard } from "~/entities/product";
import { useAuth } from "~/features/auth-login";

// ❌ 잘못된 import
import { ProductCard } from "~/entities/product/ui/ProductCard";
import { useAuth } from "~/features/auth-login/model/useAuth";
```

### 3. 슬라이스 간 격리

**동일 레이어의 슬라이스는 서로 직접 import 금지**

```typescript
// ❌ 금지: features 간 직접 의존
// features/cart/model/useCart.ts
import { useAuth } from "~/features/auth-login"; // 금지!

// ✅ 허용: entities를 통한 간접 의존
// features/cart/model/useCart.ts
import { getUserId } from "~/entities/user"; // OK
```

## Remix 라우트 작성 규칙

### app/routes/ 파일 작성 원칙

**라우트는 오직 조합(Composition)만 수행**

```typescript
// ✅ 올바른 라우트 파일
// app/routes/products.$id.tsx
import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { ProductDetail } from "~/widgets/product-detail";
import { getProduct } from "~/entities/product";

export async function loader({ params }: LoaderFunctionArgs) {
  const product = await getProduct(params.id!);
  return json({ product });
}

export default function ProductPage() {
  const { product } = useLoaderData<typeof loader>();
  return <ProductDetail product={product} />;
}
```

**❌ 라우트에서 금지:**

- 비즈니스 로직 직접 구현
- 복잡한 상태 관리 (useState 남발)
- 긴 JSX (100줄 이상)
- API 호출 로직 직접 작성

## 파일 생성 시 체크리스트

새 파일 생성 전 반드시 확인:

1. **위치가 올바른가?**
   - UI 컴포넌트 → `entities/[domain]/ui/` 또는 `shared/ui/`
   - API 함수 → `entities/[domain]/model/` 또는 `shared/api/`
   - 비즈니스 훅 → `features/[feature]/model/`

2. **의존성 방향이 올바른가?**
   - 하위 레이어만 import 하는가?
   - 같은 레벨의 다른 슬라이스를 import 하지 않는가?

3. **Public API가 정의되었는가?**
   - 새 슬라이스를 만들면 `index.ts` 파일 생성
   - export 할 것만 명시적으로 노출

## 예외 규칙

**예외는 없습니다.** FSD 규칙을 위반하는 코드는 작성하지 말고, 기존 코드가 위반하면 즉시 리팩토링하세요.

## 자주 하는 실수

### 1. features 간 직접 의존

```typescript
// ❌ 잘못됨
// features/product-list/model/useProductList.ts
import { useAuth } from "~/features/auth-login";

// ✅ 올바름: entities를 통해 간접 의존
import { getCurrentUser } from "~/entities/user";
```

### 2. 라우트에 로직 구현

```typescript
// ❌ 잘못됨
export default function ProductPage() {
  const [products, setProducts] = useState([]);
  useEffect(() => { /* 복잡한 로직 */ }, []);
  return <div>{/* 100줄 JSX */}</div>;
}

// ✅ 올바름: Widget으로 분리
export default function ProductPage() {
  const { products } = useLoaderData<typeof loader>();
  return <ProductListWidget products={products} />;
}
```

### 3. shared에서 상위 레이어 import

```typescript
// ❌ 금지
// shared/lib/format.ts
import { Product } from "~/entities/product"; // 절대 금지!

// ✅ 올바름: 타입은 제네릭으로
export function formatProduct<T>(product: T) {
  /* ... */
}
```

## 요약

1. **계층 구조 준수**: app → widgets → features → entities → shared
2. **의존성 단방향**: 위 → 아래만 허용
3. **Public API**: `index.ts`로만 노출
4. **슬라이스 격리**: 같은 레벨 간 직접 import 금지
5. **라우트 최소화**: app/routes는 조합만 수행

**위반 시 즉시 수정하세요!**
