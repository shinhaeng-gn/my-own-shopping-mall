import { productHandlers } from "./products";
import { authHandlers } from "./auth";

// 모든 핸들러를 하나로 통합
export const handlers = [...productHandlers, ...authHandlers];
