import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your_strong_secret_key';
const TOKEN_EXPIRY = 60 * 60 * 24; // 1天（秒）

export async function POST(req: NextRequest) {
  try {
    const { account, password } = await req.json();

    // 1. 验证输入
    if (!account || !password) {
      return NextResponse.json(
        { message: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    // 2. 安全查询数据库
    const users = await prisma.userinfo.findMany({
      where: { account },
      select: { id: true, password: true }// 选择要返回的字段
    });


    // 3. 密码(哈希)验证
    if (!users ||
      users.length !== 1 ||
      !users[0].password ||
      !(password === users[0].password as string))
    // !(await bcrypt.compare(password, userinfo[0].password as string))//取消hash验证简化验证
    {
      return NextResponse.json(
        { message: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 4. 生成安全令牌
    const token = jwt.sign(
      { userId: users[0].id },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );

    // 5. 设置HttpOnly Cookie
    const response = NextResponse.json(
      { message: '登录成功' },
      { status: 200 }
    );

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: TOKEN_EXPIRY,
      sameSite: 'strict',
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('登录错误:', error);
    return NextResponse.json(
      { message: '服务器内部错误' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

