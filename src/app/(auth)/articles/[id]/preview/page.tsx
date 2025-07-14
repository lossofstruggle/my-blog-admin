"use client";

import { useState, useEffect } from "react";
import { Button, message, Spin, Divider } from "antd";
import { useRouter, useParams } from "next/navigation";
import { formatDateWithIntl } from "@/lib/utils/date";
import { marked } from "marked";
import DOMPurify from "dompurify";

export default function PreviewArticlePage() {
  const router = useRouter();
  const params = useParams();
  const articleId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState({
    title: "",
    excerpt: "",
    content: "",
    created_time: "",
  });

  // 加载文章数据
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`/api/articles/${articleId}`);
        if (!response.ok) {
          throw new Error("文章不存在或无法获取");
        }
        const article = await response.json();
        setData(article);
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载文章失败");
        message.error("加载文章失败，请稍后重试");
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [articleId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin fullscreen size="large" tip="加载文章中..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">{error}</p>
          <Button onClick={() => router.back()}>返回</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">预览文章</h2>
        <div>
          <Button
            type="link"
            onClick={() => router.push(`/articles/${articleId}`)}
          >
            进入编辑页面
          </Button>
          <Button onClick={() => router.back()}>返回</Button>
        </div>
      </div>

      <div className=" pr-48 pt-10 h-screen">
        <h1 className="text-xl text-gray-500 ">
          {formatDateWithIntl(new Date(data.created_time), {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </h1>
        <h1 className="text-5xl font-bold pt-8 ">{data?.title}</h1>
        <Divider size="large" style={{ borderColor: "gray" }} />
        <div
          className="markdown-body  pr-4"
          style={{
            maxHeight: "calc(100vh - 200px)",
            overflowY: "auto",
            padding: "20px",
          }}
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(
              marked.parse(data?.content ?? "") as string
            ),
          }}
        />
      </div>
    </div>
  );
}
