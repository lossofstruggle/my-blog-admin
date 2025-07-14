"use client";
import { useCallback, useEffect, useState } from "react";
import { Form, Input, Button, message, Spin } from "antd";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import "@uiw/react-markdown-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

// 动态加载Markdown编辑器（优化加载状态）
const MarkdownEditor = dynamic(
  () => import("@uiw/react-markdown-editor").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="h-[500px] flex items-center justify-center border rounded-md">
        <Spin fullscreen tip="加载编辑器中..." />
      </div>
    ),
  }
);

export default function EditQuestionPage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const params = useParams();
  const questionId = params.id;

  const fetchQuestion = useCallback(async () => {
    try {
      const response = await fetch(`/api/questions/${questionId}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "问题加载失败");
      }

      const question = await response.json();
      setTimeout(() => {
        form.setFieldsValue({
          title: question.title,
          content: question.content,
        });
      });
    } catch {
      message.error("问题加载失败");
    } finally {
      setLoading(false);
    }
  }, [questionId, form]);

  useEffect(() => {
    fetchQuestion();
  }, [fetchQuestion]);

  const onFinish = useCallback(
    async (values: { title: string; content: string }) => {
      setSubmitting(true);
      try {
        const response = await fetch(`/api/questions/${questionId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });

        if (response.ok) {
          message.success("问题更新成功");
          router.push("/questions");
        }
      } catch {
        message.error("网络请求异常");
      } finally {
        setSubmitting(false);
      }
    },
    [questionId, router]
  );
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin fullscreen size="large" tip="加载文章中..." />
      </div>
    );
  }
  const handleCancel = () => {
    // 添加确认提示
    if (form.isFieldsTouched()) {
      const confirm = window.confirm("内容尚未保存，确定离开吗？");
      if (!confirm) return;
    }
    router.back();
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">笔记记录</h2>
        <Button onClick={handleCancel}>返回</Button>
      </div>

      <Form
        form={form}
        name="new-question"
        onFinish={onFinish}
        layout="vertical"
        className="space-y-6"
      >
        <Form.Item
          name="title"
          label="问题记录"
          rules={[
            { required: true, whitespace: true, message: "请输入有效的标题" },
          ]}
        >
          <Input placeholder="请输入文章标题" size="large" />
        </Form.Item>
        <Form.Item
          name="content"
          label="解决方案"
          rules={[{ required: true, message: "请输入解决方案" }]}
        >
          <MarkdownEditor
            height="500px"
            visible={true}
            className="border rounded-md overflow-hidden"
          />
        </Form.Item>

        <Form.Item className="flex ">
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            disabled={submitting}
          >
            {submitting ? "保存中..." : "保存"}
          </Button>
          <Button onClick={handleCancel} disabled={submitting}>
            取消
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
