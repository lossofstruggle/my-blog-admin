import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from "uuid";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams;
        const keyword = searchParams.get('keyword');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where: any = {};

        // 多字段模糊查询（匹配 name 或 description 字段）
        if (keyword) {
            where.OR = [
                { title: { contains: keyword, mode: 'insensitive' } }, // 不区分大小写
                { excerpt: { contains: keyword, mode: 'insensitive' } },
            ];
        }
        // 执行查询
        const articles = await prisma.article.findMany({
            where,
        });
        return NextResponse.json(articles)
    } catch {
        return NextResponse.json({ message: "查询失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect()
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const newArticle = await prisma.article.create({
            data: {
                id: uuidv4(),
                title: body.title,
                excerpt: body.excerpt,
                content: body.content,
                tags: body.tags,
                created_by: "admin",
                created_time: new Date()
            }
        })
        return NextResponse.json(newArticle, { status: 200 })
    } catch {
        return NextResponse.json({ message: "文章创建失败" }, { status: 500 })
    }
    finally {
        await prisma.$disconnect
    }
}
