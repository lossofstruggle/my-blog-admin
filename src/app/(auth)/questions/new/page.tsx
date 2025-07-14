"use client";
import { useCallback, useEffect, useState, useRef } from "react"; // 新增useRef导入
import {
  Form,
  Input,
  Button,
  message,
  Spin,
  Select,
  Modal,
  Divider,
  Space,
} from "antd";
import { PlusOutlined } from "@ant-design/icons"; // 新增图标导入
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import "@uiw/react-markdown-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import { TagItem } from "@/lib/models/Tag";
import type { InputRef } from "antd/es/input"; // 新增InputRef类型导入
import { v4 as uuidv4 } from "uuid";

// 定义表单值的类型接口，增强类型安全
interface FormValues {
  title: string;
  content: string;
  tags: string; // 单个标签值（若支持多选可改为string[]）
}

// 动态加载Markdown编辑器（优化SSR和加载体验）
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

export default function NewQuestionPage() {
  const router = useRouter();
  const [form] = Form.useForm<FormValues>(); // 绑定表单类型
  const [submitting, setSubmitting] = useState(false);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [isTagsLoading, setIsTagsLoading] = useState(true); // 标签加载状态
  const inputRef = useRef<InputRef>(null);

  // 新增：定义之前缺失的状态变量
  const [items, setItems] = useState<string[]>([]); // 存储标签选项列表
  const [name, setName] = useState(""); // 新增标签输入框的值

  // 新增：处理输入框变化的函数
  const onNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };

  // 获取标签列表（增加错误处理和加载状态）
  const fetchTags = useCallback(async () => {
    try {
      setIsTagsLoading(true);
      const response = await fetch("/api/tags");

      if (!response.ok) {
        throw new Error(`获取标签失败: ${response.statusText}`);
      }

      const data: TagItem[] = await response.json();
      setTags(data);
      setItems(data.map((tag) => tag.name)); // 初始化标签选项列表
      console.log("Fetched tags:", data);
    } catch (error) {
      message.error("获取标签列表失败，请刷新页面重试");
      console.error("Fetch tags error:", error);
    } finally {
      setIsTagsLoading(false);
    }
  }, []);

  // 初始化：加载标签和设置页面标题
  useEffect(() => {
    document.title = "创建笔记 - 问题记录"; // 设置有意义的页面标题
    fetchTags();
  }, [fetchTags]);

  // 表单提交处理（完善类型和数据处理）
  const onFinish = async (values: FormValues) => {
    setSubmitting(true);
    console.log("Form submitted with values:", values);
    try {
      // 提交前数据校验
      if (!values.title.trim()) {
        message.error("标题不能为空");
        return;
      }

      const response = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (response.ok) {
        message.success("问题创建成功，正在跳转...");

        setTimeout(() => router.push("/questions"), 1500);
      } else {
        message.error(`创建失败: ${result.message || "服务器处理错误"}`);
      }
    } catch (error) {
      message.error("网络请求异常，请检查网络连接");
      console.error("Submit form error:", error);
    } finally {
      setSubmitting(false);
    }
  };

  // 取消操作（使用Antd的Modal.confirm替代原生confirm，风格统一）
  const handleCancel = () => {
    if (form.isFieldsTouched()) {
      Modal.confirm({
        title: "内容尚未保存，确定离开吗？",
        okText: "确定离开",
        cancelText: "取消",
        onOk: () => {
          router.back();
        },
      });
    } else {
      router.back();
    }
  };

  // 新增标签选项的处理函数
  const addItem = async (
    e?:
      | React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
      | React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e) e.preventDefault();
    if (!name.trim()) return; // 避免添加空标签
    // 更新标签列表（去重处理）
    if (name && !items.includes(name)) {
      try {
        const response = await fetch("/api/tags", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: uuidv4(), // 使用uuid生成唯一ID
            name: name.trim(),
            date: new Date(), // 使用ISO格式存储日期
          }),
        });

        if (response.ok) {
          message.success("标签添加成功");
          setItems([...items, name]);
          // 同步更新Select的选项（如果需要立即生效）
          setTags((prev) => [...prev, { name } as TagItem]);
        }
      } catch (error) {
        message.error("网络请求异常，请检查网络连接");
        console.error("Submit form error:", error);
      }
    }

    setName(""); // 清空输入框
    setTimeout(() => {
      inputRef.current?.focus(); // 聚焦到输入框
    }, 0);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">创建笔记记录</h2>
        <Button onClick={handleCancel} size="middle">
          返回列表
        </Button>
      </div>
      <Form<FormValues>
        form={form}
        name="new-question"
        onFinish={onFinish}
        layout="vertical"
        className="space-y-6 bg-white p-6 rounded-lg "
        initialValues={{ content: "" }}
      >
        <Form.Item<FormValues>
          name="title"
          label="问题标题"
          rules={[
            { required: true, message: "请输入问题标题" },
            { whitespace: true, message: "标题不能只包含空格" },
            { max: 100, message: "标题长度不能超过100个字符" },
          ]}
          tooltip="请简要描述问题核心内容，便于快速识别"
        >
          <Input
            placeholder="例如：如何解决React hydration错误？"
            size="large"
            maxLength={100}
          />
        </Form.Item>

        <Form.Item<FormValues>
          name="content"
          label="解决方案详情"
          rules={[{ required: true, message: "请输入解决方案内容" }]}
          tooltip="使用Markdown格式编写，可以添加代码块、列表等格式"
        >
          <MarkdownEditor
            height="500px"
            visible={true}
            className="border rounded-md overflow-hidden transition-all"
            placeholder="请详细描述问题的解决方案，包括步骤、代码示例等..."
            toolbars={[
              "undo",
              "redo",
              "bold",
              "italic",
              "header",
              "strike",
              "underline",
              "quote",
              "olist",
              "ulist",
              "todo",
              "link",
              // "image",
              "code",
              "codeBlock",
            ]}
            onChange={(value) => {
              form.setFieldsValue({ content: value?.toString() || "" });
            }}
          />
        </Form.Item>

        <Form.Item<FormValues>
          name="tags"
          label="问题分类标签"
          rules={[{ required: true, message: "请选择至少一个标签" }]}
        >
          <Select
            className="w-full"
            placeholder="选择问题分类标签"
            options={tags.map((tag) => ({
              value: tag.name,
              label: tag.name,
            }))}
            loading={isTagsLoading}
            showSearch
            filterOption={(input, option) =>
              option
                ? option.label.toLowerCase().includes(input.toLowerCase())
                : false
            }
            popupRender={(menu) => (
              <>
                {menu}
                <Divider style={{ margin: "8px 0" }} />
                <Space style={{ padding: "0 8px 4px" }}>
                  <Input
                    placeholder="请输入新标签"
                    ref={inputRef}
                    value={name}
                    onChange={onNameChange}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      // 支持回车添加标签
                      if (e.key === "Enter") {
                        addItem(e);
                      }
                    }}
                  />
                  <Button
                    type="text"
                    icon={<PlusOutlined />}
                    onClick={() => addItem()}
                  >
                    添加
                  </Button>
                </Space>
              </>
            )}
          />
        </Form.Item>

        <Form.Item className="flex justify-end space-x-3 pt-4">
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            disabled={submitting}
            size="middle"
          >
            保存
          </Button>
          <Button onClick={handleCancel} disabled={submitting} size="middle">
            取消
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
