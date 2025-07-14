import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // 检查用户是否已登录（这里要根据你的身份验证方式进行调整）
  const isAuthenticated = request.cookies.get('auth_token') !== undefined

  // 如果用户未登录，尝试访问(auth)路由组内的页面，就重定向到登录页面
  if (!isAuthenticated && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

// 配置中间件的应用范围
export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*'],
}