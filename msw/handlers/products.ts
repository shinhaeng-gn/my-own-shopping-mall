import { http, HttpResponse } from "msw";

// 상품 목 데이터
const products = [
  {
    id: "1",
    name: "Premium T-Shirt",
    price: 29000,
    category: "clothing",
    image: "/images/tshirt.jpg",
    description: "고급 면 소재의 프리미엄 티셔츠",
    stock: 100,
  },
  {
    id: "2",
    name: "Denim Jeans",
    price: 89000,
    category: "clothing",
    image: "/images/jeans.jpg",
    description: "편안한 착용감의 데님 진",
    stock: 50,
  },
  {
    id: "3",
    name: "Leather Bag",
    price: 159000,
    category: "accessories",
    image: "/images/bag.jpg",
    description: "고급 가죽 크로스백",
    stock: 30,
  },
];

export const productHandlers = [
  // GET /api/products - 상품 목록 조회
  http.get("/api/products", () => {
    return HttpResponse.json({
      success: true,
      data: products,
    });
  }),

  // GET /api/products/:id - 상품 상세 조회
  http.get("/api/products/:id", ({ params }) => {
    const { id } = params;
    const product = products.find((p) => p.id === id);

    if (!product) {
      return HttpResponse.json(
        {
          success: false,
          error: "상품을 찾을 수 없습니다.",
        },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: product,
    });
  }),

  // POST /api/products - 상품 생성
  http.post("/api/products", async ({ request }) => {
    const newProduct = (await request.json()) as Record<string, any>;
    const product = {
      id: String(products.length + 1),
      ...newProduct,
    };
    products.push(product as any);

    return HttpResponse.json(
      {
        success: true,
        data: product,
      },
      { status: 201 }
    );
  }),

  // PUT /api/products/:id - 상품 수정
  http.put("/api/products/:id", async ({ params, request }) => {
    const { id } = params;
    const updates = (await request.json()) as Record<string, any>;
    const index = products.findIndex((p) => p.id === id);

    if (index === -1) {
      return HttpResponse.json(
        {
          success: false,
          error: "상품을 찾을 수 없습니다.",
        },
        { status: 404 }
      );
    }

    products[index] = { ...products[index], ...updates };

    return HttpResponse.json({
      success: true,
      data: products[index],
    });
  }),

  // DELETE /api/products/:id - 상품 삭제
  http.delete("/api/products/:id", ({ params }) => {
    const { id } = params;
    const index = products.findIndex((p) => p.id === id);

    if (index === -1) {
      return HttpResponse.json(
        {
          success: false,
          error: "상품을 찾을 수 없습니다.",
        },
        { status: 404 }
      );
    }

    products.splice(index, 1);

    return HttpResponse.json({
      success: true,
      message: "상품이 삭제되었습니다.",
    });
  }),
];
