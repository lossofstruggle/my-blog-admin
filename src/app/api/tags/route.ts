import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

export async function GET() {
    try {
        const tags = await prisma.tag.findMany();
        return NextResponse.json(tags)
    } catch {
        return NextResponse.json({ message: "标签获取失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect()
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        await console.log(body);
        const newTag = await prisma.tag.create({
            data: {
                id: body.id,
                name: body.name,
                date: new Date()
            }
        })
        if (newTag)
            return NextResponse.json(newTag, { status: 200 })
    } catch {
        return NextResponse.json({ message: "标签创建失败" }, { status: 500 })
    }
    finally {
        await prisma.$disconnect
    }
}






