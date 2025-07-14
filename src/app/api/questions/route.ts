
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from "uuid";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams;
        const keyword = searchParams.get('keyword');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where: any = {};

        if (keyword) {
            where.OR = [
                { title: { contains: keyword, mode: 'insensitive' } },
                { content: { contains: keyword, mode: 'insensitive' } },
            ]
        }

        const questions = await prisma.question.findMany({
            where
        });
        return NextResponse.json(questions)
    } catch {
        return NextResponse.json({ message: "问题获取失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect()
    }
}


export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const newQuestion = await prisma.question.create({
            data: {
                id: uuidv4(),
                title: body.title,
                content: body.content,
                tags: body.tags,
                created_by: "admin",
                created_time: new Date()
            }
        })
        return NextResponse.json(newQuestion, { status: 200 })
    } catch {
        return NextResponse.json({ message: "问题创建失败" }, { status: 500 })
    } finally {
        await prisma.$disconnect()
    }
}
