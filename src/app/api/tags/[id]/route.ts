import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;
        const body = await req.json();
        const newTag = await prisma.tag.update({
            where: {
                id: id
            },
            data: {
                name: body.name,
                date: new Date()
            }
        })
        return NextResponse.json(newTag, { status: 200 })
    } catch {
        return NextResponse.json({ message: "标签修改失败" }, { status: 500 })
    }
    finally {
        await prisma.$disconnect
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = (await params).id;
        if (!id) {
            return NextResponse.json({ message: '缺少标签 ID' }, { status: 400 });
        }
        await prisma.tag.delete({
            where: { id }
        });
        return NextResponse.json({ message: '标签删除成功' }, { status: 200 });
    } catch {
        return NextResponse.json({ message: '删除标签失败' }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}