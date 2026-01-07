import { setupServer } from "msw/node";
import { handlers } from "./handlers";

// Node.js용 MSW 서버 설정
export const server = setupServer(...handlers);

// 독립 실행 시 서버 시작
if (import.meta.url === `file://${process.argv[1]}`) {
  const PORT = process.env.MSW_PORT || 3001;

  server.listen({
    onUnhandledRequest: "warn",
  });

  console.log(`🚀 MSW Mock Server is running on port ${PORT}`);
  console.log(`📝 Available endpoints:`);
  console.log(`   - GET    /api/products`);
  console.log(`   - GET    /api/products/:id`);
  console.log(`   - POST   /api/products`);
  console.log(`   - PUT    /api/products/:id`);
  console.log(`   - DELETE /api/products/:id`);
  console.log(`   - POST   /api/auth/login`);
  console.log(`   - POST   /api/auth/register`);
  console.log(`   - POST   /api/auth/logout`);
  console.log(`   - GET    /api/auth/me`);
}
