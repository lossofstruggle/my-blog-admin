"use client";
import { useCallback, useEffect, useState } from "react";
import { Form, Button, message, Spin } from "antd";
import { useParams, useRouter } from "next/navigation";
import "@uiw/react-markdown-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import TextArea from "antd/es/input/TextArea";

export default function EditQuestionPage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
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
        <h2 className="text-xl font-bold text-gray-800">笔记查看</h2>
        <div className="flex gap-2">
          <Button
            type="link"
            onClick={() => router.push(`/questions/${questionId}`)}
          >
            进入编辑界面
          </Button>
          <Button onClick={handleCancel}>返回</Button>
        </div>
      </div>
      <Form
        form={form}
        name="new-question"
        onFinish={onFinish}
        layout="vertical"
        className="space-y-6"
        disabled
      >
        <Form.Item name="title">
          <TextArea rows={2} />
        </Form.Item>
        <Form.Item name="content">
          <TextArea
            autoSize={{ minRows: 20, maxRows: 20 }} // 固定为20行，超出时滚动
            style={{ overflowY: "auto" }}
          />
        </Form.Item>
      </Form>
    </div>
  );
}
