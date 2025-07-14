-- CreateTable
CREATE TABLE "answer" (
    "id" VARCHAR(32) NOT NULL,
    "questionid" VARCHAR(255),
    "content" TEXT,
    "author" VARCHAR(255),
    "date" TIMESTAMP(6),
    "likes" INTEGER,
    "revision" INTEGER,
    "created_by" VARCHAR(32),
    "created_time" TIMESTAMP(6),
    "updated_by" VARCHAR(32),
    "updated_time" TIMESTAMP(6),

    CONSTRAINT "answer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article" (
    "id" VARCHAR(255) NOT NULL,
    "title" VARCHAR(255),
    "excerpt" VARCHAR(900),
    "content" TEXT,
    "tags" VARCHAR(255),
    "views" INTEGER,
    "likes" INTEGER,
    "shares" INTEGER,
    "author" VARCHAR(255),
    "date" TIMESTAMP(6),
    "revision" INTEGER,
    "created_by" VARCHAR(32),
    "created_time" TIMESTAMP(6),
    "updated_by" VARCHAR(32),
    "updated_time" TIMESTAMP(6),

    CONSTRAINT "article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game" (
    "id" VARCHAR(255) NOT NULL,
    "title" VARCHAR(255),
    "description" VARCHAR(255),
    "videourl" VARCHAR(255),
    "thumbnail" VARCHAR(255),
    "tags" VARCHAR(255),
    "date" TIMESTAMP(6),
    "views" INTEGER,
    "likes" INTEGER,
    "shares" INTEGER,
    "author" VARCHAR(255),
    "revision" INTEGER,
    "created_by" VARCHAR(32),
    "created_time" TIMESTAMP(6),
    "updated_by" VARCHAR(32),
    "updated_time" TIMESTAMP(6),

    CONSTRAINT "game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question" (
    "id" VARCHAR(32) NOT NULL,
    "title" VARCHAR(255),
    "content" TEXT,
    "tags" VARCHAR(255),
    "date" TIMESTAMP(6),
    "answers" INTEGER,
    "author" VARCHAR(255),
    "revision" INTEGER,
    "created_by" VARCHAR(32),
    "created_time" TIMESTAMP(6),
    "updated_by" VARCHAR(32),
    "updated_time" TIMESTAMP(6),

    CONSTRAINT "question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "userinfo" (
    "id" VARCHAR(32) NOT NULL,
    "username" VARCHAR(255),
    "avatar" VARCHAR(255),
    "bio" VARCHAR(255),
    "location" VARCHAR(255),
    "occupation" VARCHAR(255),
    "github" VARCHAR(255),
    "twitter" VARCHAR(255),
    "email" VARCHAR(255),
    "articles" INTEGER,
    "questions" INTEGER,
    "games" INTEGER,
    "followers" INTEGER,
    "revision" INTEGER,
    "created_by" VARCHAR(32),
    "created_time" TIMESTAMP(6),
    "updated_by" VARCHAR(32),
    "updated_time" TIMESTAMP(6),

    CONSTRAINT "userinfo_pkey" PRIMARY KEY ("id")
);
