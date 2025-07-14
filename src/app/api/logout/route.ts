import { NextResponse } from "next/server";

export async function POST() {
    const response = NextResponse.json(
        { message: '登出成功' },
        { status: 200 }
    );

    
    // 清除安全令牌
    response.cookies.set('auth_token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: -1, // 立即过期
        sameSite: 'strict',
        path: '/',
    });

    return response;
}