"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button, Layout as AntLayout, Menu, theme, message } from "antd";
import {
  BookOutlined,
  FileOutlined,
  HomeOutlined,
  TagsOutlined,
} from "@ant-design/icons";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import "@ant-design/v5-patch-for-react-19";

const { Header, Content, Sider } = AntLayout;

// 游戏图标自定义
const GameIcon = () => {
  return (
    <svg width="1.3em" height="1.3em" viewBox="0 0 1024 1024">
      <path d="M469.333 213.333v-42.666a42.667 42.667 0 0 1 85.334 0v42.666H768A170.667 170.667 0 0 1 938.667 384v384a85.333 85.333 0 0 1-85.334 85.333H823.34a170.667 170.667 0 0 1-97.75-30.72c-92.842-64.853-164.01-97.28-213.589-97.28-49.579 0-120.747 32.427-213.59 97.28a170.667 170.667 0 0 1-97.706 30.72h-30.037A85.333 85.333 0 0 1 85.333 768V384A170.667 170.667 0 0 1 256 213.333h213.333zM256 298.667A85.333 85.333 0 0 0 170.667 384v384h29.994a85.333 85.333 0 0 0 48.896-15.36C355.584 678.528 440.277 640 512 640c71.765 0 156.416 38.528 262.443 112.64A85.333 85.333 0 0 0 823.339 768h29.994V384A85.333 85.333 0 0 0 768 298.667H256zM384 448h42.667a42.667 42.667 0 0 1 0 85.333H384V576a42.667 42.667 0 0 1-85.333 0v-42.667H256A42.667 42.667 0 0 1 256 448h42.667v-42.667a42.667 42.667 0 1 1 85.333 0V448z m298.667-85.333a42.667 42.667 0 1 1 0 85.333 42.667 42.667 0 0 1 0-85.333zM597.333 448a42.667 42.667 0 1 1 0 85.333 42.667 42.667 0 0 1 0-85.333zM768 448a42.667 42.667 0 1 1 0 85.333A42.667 42.667 0 0 1 768 448z m-85.333 85.333a42.667 42.667 0 1 1 0 85.334 42.667 42.667 0 0 1 0-85.334z" />
    </svg>
  );
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const contentRef = useRef<HTMLDivElement>(null);
  const { token } = theme.useToken();

  // 计算Header高度并设置内容边距
  useEffect(() => {
    const header = document.querySelector("header");
    if (header) {
      if (contentRef.current) {
        contentRef.current.style.height = `calc(100vh - ${header.offsetHeight}px)`;
        contentRef.current.style.overflowY = "auto";
      }
    }

    const handleResize = () => {
      if (header) {
        if (contentRef.current) {
          contentRef.current.style.height = `calc(100vh - ${header.offsetHeight}px)`;
        }
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // 初始调用
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const menuItems = [
    // 在菜单项中添加Dashboard
    {
      key: "/dashboard",
      label: "首页",
      icon: <HomeOutlined />,
      onClick: () => router.push("/dashboard"),
    },
    {
      id: 1,
      key: "/articles",
      label: "技术文章",
      icon: <FileOutlined />,
      onClick: () => {
        router.push("/articles");
      },
    },
    {
      id: 2,
      key: "/questions",
      label: "笔记记录",
      icon: <BookOutlined />,
      onClick: () => router.push("/questions"),
    },
    {
      id: 3,
      key: "/games",
      label: (
        <div className="ml-2">
          <span>游戏天地</span>
        </div>
      ),
      hidden: true,
      icon: <GameIcon />,
      onClick: () => router.push("/games"),
    },
    {
      id: 4,
      key: "/tags",
      label: "标签管理",
      icon: <TagsOutlined />,
      onClick: () => router.push("/tags"),
    },
  ];

  const logout = async () => {
    console.log("logout要退出系统了");
    try {
      await fetch("/api/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      }).then((response) => {
        if (!response.ok) {
          throw new Error("登出失败");
        }
        return response.json();
      });
    } catch {
      message.error("登出失败");
    } finally {
      router.push("/login");
    }
  };

  return (
    <AntLayout className="relative min-h-screen">
      <Header
        className={`fixed top-0 left-0 right-0 bg-white shadow-sm z-50 transition-all duration-300`}
        style={{ borderBottom: `1px solid ${token.colorBorderSecondary}`}}
      >
        <div className="flex items-center justify-between h-full px-6">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-gray-500">技术平台</h1>
          </div>
          <div>
            <Button onClick={logout} className="ml-4">
              退出登录
            </Button>
          </div>
        </div>
      </Header>

      <AntLayout className="mt-[64px] flex-1" style={{ position: "relative" }}>
        <Sider
          width={200}
          className="bg-white shadow-sm sticky  h-[calc(100vh-64px)]"
        >
          <Menu
            mode="inline"
            selectedKeys={[pathname]}
            className="h-full border-right-0"
            items={menuItems}
          />
        </Sider>
        <AntLayout>
          <Content
            ref={contentRef}
            className="bg-white p-6 rounded-lg shadow-sm overflow-y-auto"
          >
            <AntdRegistry>{children}</AntdRegistry>
          </Content>
        </AntLayout>
      </AntLayout>
    </AntLayout>
  );
}
