import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;
        if (!id) {
            return NextResponse.json({ error: "缺少id参数" }, { status: 400 })
        }
        const article = await prisma.article.findUnique({
            where: {
                id: id
            }
        })
        return NextResponse.json(article)
    } catch {
        return NextResponse.json({ message: "查询失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect
    }
}


export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;
        if (!id) {
            return NextResponse.json({ error: "缺少id参数" }, { status: 400 })
        }
        await prisma.article.delete({
            where: {
                id: id
            }
        })
        return NextResponse.json({ message: "文章删除成功" }, { status: 200 });
    } catch {
        return NextResponse.json({ message: "文章删除失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect
    }


};

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {

    const id = (await params).id;
    try {
        const body = await req.json();
        const newArticle = await prisma.article.update({
            where: {
                id: id
            },
            data: {
                title: body.title,
                excerpt: body.excerpt,
                content: body.content,
                tags: body.tags,
                created_by: "admin",
                updated_by: "admin",
                updated_time: new Date()
            }
        })
        return NextResponse.json(newArticle, { status: 200 })
    } catch { NextResponse.json({ message: "文章更新失败" }, { status: 500 }) } finally { await prisma.$disconnect }
}



