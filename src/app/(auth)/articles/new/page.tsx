"use client";
import { useState, useEffect } from "react";
import { Form, Input, Button, message, Spin, Space } from "antd";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import "@uiw/react-markdown-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import { Modal } from "antd";

// 定义表单值类型接口，增强类型安全
interface ArticleFormValues {
  title: string;
  excerpt?: string; // 摘要可选
  content: string;
}

// 动态加载Markdown编辑器（优化加载体验）
const MarkdownEditor = dynamic(
  () => import("@uiw/react-markdown-editor").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="h-[500px] flex items-center justify-center border rounded-md bg-gray-50">
        <Spin fullscreen tip="加载编辑器中..." />
      </div>
    ),
  }
);

export default function NewArticlePage() {
  const router = useRouter();
  const [form] = Form.useForm<ArticleFormValues>(); // 绑定表单类型
  const [submitting, setSubmitting] = useState(false);

  // 初始化页面标题
  useEffect(() => {
    document.title = "新增文章 - 内容管理";
  }, []);

  // 表单提交处理
  const onFinish = async (values: ArticleFormValues) => {
    setSubmitting(true);
    try {
      // 客户端二次校验
      if (!values.title.trim()) {
        message.error("文章标题不能为空");
        return;
      }
      if (!values.content.trim()) {
        message.error("文章内容不能为空");
        return;
      }

      const response = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (response.ok) {
        message.success("文章创建成功，正在跳转...", 1.5);
        // 延迟跳转，确保用户看到成功提示
        setTimeout(() => router.push("/articles"), 1500);
      } else {
        message.error(`创建失败: ${result.message || "服务器处理错误"}`);
      }
    } catch (error) {
      message.error("网络请求异常，请检查网络连接");
      console.error("提交文章失败:", error);
    } finally {
      setSubmitting(false);
    }
  };

  // 取消操作（使用Antd风格确认框，统一交互体验）
  const handleCancel = () => {
    if (form.isFieldsTouched()) {
      Modal.confirm({
        title: "内容尚未保存，确定要离开吗？",
        okText: "确认离开",
        cancelText: "取消",
        onOk: () => {
          router.back();
        },
      });
    } else {
      router.back();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      {/* 页面标题栏 */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">新增文章</h2>
        <Button onClick={handleCancel} size="middle">
          返回文章列表
        </Button>
      </div>

      {/* 表单容器 */}
      <Form<ArticleFormValues>
        form={form}
        name="new-article"
        onFinish={onFinish}
        layout="vertical"
        className="space-y-6 bg-white p-6 rounded-lg" // 卡片式布局，提升视觉体验
        initialValues={{ excerpt: "" }} // 初始化可选字段，避免undefined
      >
        {/* 文章标题 */}
        <Form.Item<ArticleFormValues>
          name="title"
          label="文章标题"
          rules={[
            { required: true, message: "请输入文章标题" },
            { whitespace: true, message: "标题不能仅包含空格" },
            { max: 100, message: "标题长度不能超过100个字符" },
          ]}
          tooltip="请输入简洁明了的标题，便于用户快速理解文章内容"
        >
          <Input
            placeholder="例如：React表单最佳实践指南"
            size="large"
            maxLength={100}
          />
        </Form.Item>

        {/* 文章摘要 */}
        <Form.Item<ArticleFormValues>
          name="excerpt"
          label="文章摘要"
          rules={[{ max: 200, message: "摘要长度不能超过200个字符" }]}
          tooltip="简要介绍文章核心内容，将用于列表展示和搜索引擎索引"
        >
          <Input.TextArea
            rows={3}
            placeholder="请输入文章摘要（选填，不超过200字）"
            showCount
            maxLength={200}
          />
        </Form.Item>

        {/* 文章内容（Markdown编辑器） */}
        <Form.Item<ArticleFormValues>
          name="content"
          label="文章内容"
          rules={[{ required: true, message: "请输入文章内容" }]}
          tooltip="支持Markdown格式，可使用#标题、**加粗**、`代码块`等语法"
        >
          <MarkdownEditor
            height="500px"
            visible={true}
            className="border rounded-md overflow-hidden transition-all"
            data-color-mode="dark"
            placeholder="请输入文章正文内容..."
            // 同步编辑器内容到表单（解决部分场景下值不同步问题）
            onChange={(value) => {
              form.setFieldsValue({ content: value || "" });
            }}
          />
        </Form.Item>

        {/* 操作按钮区 */}
        <Form.Item className="flex justify-end pt-4">
          <Space size="middle">
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              disabled={submitting}
              size="middle"
            >
              保存文章
            </Button>
            <Button onClick={handleCancel} disabled={submitting} size="middle">
              取消
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
}
