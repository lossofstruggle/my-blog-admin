import { NextRequest, NextResponse } from 'next/server';
// import { jwtVerify } from 'jose';

// 路由配置 - 使用Set提高匹配性能
const PROTECTED_ROUTES = new Set(['/dashboard', '/articles', '/questions', '/tags', '/hobbys']);
const PUBLIC_ROUTES = new Set(['/login', '/api', '/_next', '/favicon.ico']);

// 安全配置
// const JWT_ALGORITHM = 'HS256';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname === '/') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 性能优化: 跳过静态资源和API请求
  if (PUBLIC_ROUTES.has(pathname.split('/')[1])) {
    return NextResponse.next();
  }

  // 检查是否为受保护的路由
  const isProtectedRoute = Array.from(PROTECTED_ROUTES).some(
    route => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  // 安全增强: 使用HTTP-only Cookie
  const token = request.cookies.get('auth_token')?.value;

  // 未授权处理
  if (!token && isProtectedRoute) {
    return createUnauthorizedResponse(request);
  }


  // try {
  //   // 安全验证JWT
  //   const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
  //   const { payload } = await jwtVerify(token, secret, {
  //     algorithms: [JWT_ALGORITHM],
  //     issuer: 'your-app', // 验证签发者
  //     audience: 'your-app' // 验证接收者
  //   });

  //   // 将用户信息注入请求头
  //   const response = NextResponse.next();
  //   response.headers.set('X-User-ID', payload.sub as string);
  //   return response;
  // } catch (error) {
  //   console.error('[Auth] Token verification failed:', error);
  //   return createUnauthorizedResponse(request);
  // }
}

// 重构: 统一未授权响应处理
function createUnauthorizedResponse(request: NextRequest) {
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('from', request.nextUrl.pathname);

  console.log(loginUrl);
  // 清除无效Token
  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete('auth_token');
  return response;
}

// 配置优化
export const config = {
  matcher: [
    /*
     * 匹配所有路径:
     * 1. 排除所有/public文件夹下的资源
     * 2. 排除所有/_next文件夹下的资源
     * 3. 排除所有/api路径
     */
    '/((?!api|_next|public|favicon.ico).*)',
  ],
};