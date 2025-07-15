import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();



export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;

        if (!id) {
            return NextResponse.json({ message: "缺少id参数" }, { status: 400 })
        }
        const question = await prisma.question.findUnique({
            where: {
                id: id
            }
        })
        if (question) {
            return NextResponse.json(question)
        } else {
            return NextResponse.json({ message: "问题不存在" }, { status: 404 })
        }
    } catch {
        return NextResponse.json({ error: "问题获取失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect
    }
};

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;
        if (!id) {
            return NextResponse.json({ message: "缺少id参数" }, { status: 400 })
        }
        await prisma.question.delete({
            where: {
                id: id
            }
        })
        return NextResponse.json({ message: "问题删除成功" }, { status: 200 });
    } catch {
        return NextResponse.json({ message: "问题删除失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect
    }
}


export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;
        const body = await req.json();
        const newQuestion = await prisma.question.update({
            where: {
                id: id
            },
            data: {
                title: body.title,
                content: body.content,
                updated_time: new Date()
            }
        })
        return NextResponse.json(newQuestion, { status: 200 })
    } catch {
        return NextResponse.json({ message: "问题更新失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect
    }

}
