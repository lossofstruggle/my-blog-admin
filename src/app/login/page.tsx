"use client";
import { useState, useCallback } from "react";
import { Form, Input, Button, message, Typography } from "antd";
import { useRouter } from "next/navigation";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import "@ant-design/v5-patch-for-react-19";

const { Text } = Typography;

const PASSWORD_STRENGTH_RULES = [
  { required: true, message: "请输入密码" },
  { min: 8, message: "密码长度至少8位" },
  {
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
    message: "需包含大小写字母和数字",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleLogin = useCallback(
    async (values: { account: string; password: string }) => {
      setLoading(true);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时

        const response = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json();
          message.error(errorData.message || "登录失败，请检查用户名和密码");
          form.setFieldsValue({ password: "" }); // 清空密码字段
          return;
        }

        message.success("登录成功");
        form.resetFields();
        router.push("/dashboard");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        if (error.name === "AbortError") {
          message.error("请求超时，请检查网络连接");
        } else {
          message.error("网络请求异常");
        }
      } finally {
        setLoading(false);
      }
    },
    [form, router]
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-xl transition-all hover:shadow-2xl">
        <div className="text-center">
          <div className="mx-auto bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            <LockOutlined className="text-indigo-600 text-2xl" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">技术平台</h2>
          <p className="mt-2 text-gray-500">请输入您的账户信息</p>
        </div>

        <Form
          form={form}
          name="login"
          onFinish={handleLogin}
          autoComplete="off"
          className="space-y-6 mt-8"
          initialValues={{ remember: true }}
        >
          <Form.Item
            name="account"
            rules={[
              { required: true, message: "请输入用户名" },
              { min: 3, message: "用户名长度至少3位" },
            ]}
          >
            <Input
              prefix={<UserOutlined className="text-gray-400" />}
              placeholder="用户名"
              size="large"
              autoFocus
            />
          </Form.Item>

          <Form.Item name="password" rules={PASSWORD_STRENGTH_RULES}>
            <Input.Password
              prefix={<LockOutlined className="text-gray-400" />}
              placeholder="密码"
              size="large"
            />
          </Form.Item>

          <div className="text-right -mt-4">
            <Text type="secondary" className="text-xs">
              密码需包含大小写字母和数字
            </Text>
          </div>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="w-full h-12 font-bold shadow-lg"
              loading={loading}
            >
              登 录
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
