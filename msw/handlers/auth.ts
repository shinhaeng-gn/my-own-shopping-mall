import { http, HttpResponse } from "msw";

// 목 사용자 데이터
const users = [
  {
    id: "1",
    email: "test@example.com",
    password: "password123",
    name: "김쇼핑",
  },
];

let sessions: Record<string, { userId: string; token: string }> = {};

export const authHandlers = [
  // POST /api/auth/login - 로그인
  http.post("/api/auth/login", async ({ request }) => {
    const { email, password } = (await request.json()) as {
      email: string;
      password: string;
    };

    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return HttpResponse.json(
        {
          success: false,
          error: "이메일 또는 비밀번호가 올바르지 않습니다.",
        },
        { status: 401 }
      );
    }

    const token = `mock-token-${Date.now()}`;
    sessions[token] = { userId: user.id, token };

    return HttpResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      },
    });
  }),

  // POST /api/auth/register - 회원가입
  http.post("/api/auth/register", async ({ request }) => {
    const { email, password, name } = (await request.json()) as {
      email: string;
      password: string;
      name: string;
    };

    const existingUser = users.find((u) => u.email === email);

    if (existingUser) {
      return HttpResponse.json(
        {
          success: false,
          error: "이미 존재하는 이메일입니다.",
        },
        { status: 400 }
      );
    }

    const newUser = {
      id: String(users.length + 1),
      email,
      password,
      name,
    };

    users.push(newUser);

    const token = `mock-token-${Date.now()}`;
    sessions[token] = { userId: newUser.id, token };

    return HttpResponse.json(
      {
        success: true,
        data: {
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
          },
          token,
        },
      },
      { status: 201 }
    );
  }),

  // POST /api/auth/logout - 로그아웃
  http.post("/api/auth/logout", ({ request }) => {
    const token = request.headers.get("Authorization")?.replace("Bearer ", "");

    if (token && sessions[token]) {
      delete sessions[token];
    }

    return HttpResponse.json({
      success: true,
      message: "로그아웃되었습니다.",
    });
  }),

  // GET /api/auth/me - 현재 사용자 정보
  http.get("/api/auth/me", ({ request }) => {
    const token = request.headers.get("Authorization")?.replace("Bearer ", "");

    if (!token || !sessions[token]) {
      return HttpResponse.json(
        {
          success: false,
          error: "인증이 필요합니다.",
        },
        { status: 401 }
      );
    }

    const session = sessions[token];
    const user = users.find((u) => u.id === session.userId);

    if (!user) {
      return HttpResponse.json(
        {
          success: false,
          error: "사용자를 찾을 수 없습니다.",
        },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  }),
];
