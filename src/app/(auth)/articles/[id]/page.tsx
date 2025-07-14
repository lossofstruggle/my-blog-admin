"use client";

import { useState, useEffect, useCallback } from "react";
import { Form, Input, Button, message, Spin } from "antd";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import "@uiw/react-markdown-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

const MarkdownEditor = dynamic(
  () => import("@uiw/react-markdown-editor").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <div className="h-[500px] bg-gray-100 rounded-md" />,
  }
);

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const articleId = params.id as string;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 加载文章数据
  const fetchArticle = useCallback(async () => {
    try {
      const response = await fetch(`/api/articles/${articleId}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "文章加载失败");
      }

      const article = await response.json();
      setTimeout(() => {
        form.setFieldsValue({
          title: article.title,
          excerpt: article.excerpt,
          content: article.content,
        });
      }, 0);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "文章加载失败");
      message.error(err.message || "文章加载失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }, [articleId, form]);

  useEffect(() => {
    fetchArticle();
  }, [fetchArticle]);

  const handleSubmit = useCallback(
    async (values: { title: string; excerpt: string; content: string }) => {
      setSubmitting(true);
      try {
        const response = await fetch(`/api/articles/${articleId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });

        if (response.ok) {
          message.success("文章更新成功");
          router.push("/articles");
        } else {
          const errorData = await response.json();
          throw new Error(errorData.message || "更新失败");
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        message.error(err.message || "网络错误，请稍后重试");
      } finally {
        setSubmitting(false);
      }
    },
    [articleId, router]
  );

  const handleContentChange = (value: string) => {
    form.setFieldsValue({ content: value });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin fullscreen size="large" tip="加载文章中..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen gap-4">
        <p className="text-red-500 text-lg">{error}</p>
        <div className="flex gap-3">
          <Button onClick={() => router.back()}>返回</Button>
          <Button type="primary" onClick={fetchArticle}>
            重试
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">修改文章</h2>
        <Button onClick={() => router.back()}>返回</Button>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className="space-y-6"
      >
        <Form.Item
          id="title"
          name="title"
          label="文章标题"
          rules={[
            { required: true, message: "请输入文章标题" },
            { max: 100, message: "标题长度不能超过100个字符" },
          ]}
        >
          <Input placeholder="请输入文章标题" size="large" />
        </Form.Item>

        <Form.Item
          id="excerpt"
          name="excerpt"
          label="文章摘要"
          rules={[{ max: 300, message: "摘要长度不能超过300个字符" }]}
        >
          <Input.TextArea rows={3} placeholder="请输入文章摘要" />
        </Form.Item>

        <Form.Item
          id="content"
          name="content"
          label="文章内容"
          rules={[{ required: true, message: "请输入文章内容" }]}
        >
          <MarkdownEditor
            height="500px"
            onChange={handleContentChange}
            visible={true}
          />
        </Form.Item>

        <Form.Item id="submit" className="flex justify-end gap-3">
          <Button onClick={() => router.back()} disabled={submitting}>
            取消
          </Button>
          <Button type="primary" htmlType="submit" loading={submitting}>
            {submitting ? "保存中..." : "保存文章"}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
