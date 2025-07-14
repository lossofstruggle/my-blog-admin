"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Table,
  Button,
  Space,
  Popconfirm,
  message,
  Input,
  InputProps,
  Empty,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { Article } from "../../../lib/models/Article";
import { ColumnsType } from "antd/es/table";
import { formatToYMD } from "@/lib/utils/date";

const fetchArticlesData = async (keyword?: string) => {
  const url = keyword
    ? `/api/articles?keyword=${encodeURIComponent(keyword)}`
    : "/api/articles";
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP 错误: ${response.status}`);
  return response.json();
};

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [deleteLoadingId, setDeleteLoadingId] = useState<string | null>(null);
  const router = useRouter();

  const fetchArticles = useCallback(async (keyword?: string) => {
    setLoading(true);
    try {
      const data = await fetchArticlesData(keyword);
      setArticles(data);
    } catch (error) {
      console.error("[ArticlesPage] fetch failed:", error);
      message.error("获取文章列表失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleSearch = useCallback(async (value: string) => {
    const keyword = value.trim();
    setSearchLoading(true);
    setLoading(true);

    try {
      const data = await fetchArticlesData(keyword);
      setArticles(data);
    } catch (error) {
      console.error("[ArticlesPage] search failed:", error);
      message.error("查询文章失败");
    } finally {
      setSearchLoading(false);
      setLoading(false);
    }
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    setDeleteLoadingId(id);
    try {
      const response = await fetch(`/api/articles/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(`删除失败: ${response.statusText}`);

      // 优化：本地状态更新
      setArticles((prev) => prev.filter((item) => item.id !== id));
      message.success("文章删除成功");
    } catch (error) {
      console.error("[ArticlesPage] delete failed:", error);
      message.error("文章删除失败");
    } finally {
      setDeleteLoadingId(null);
    }
  }, []);

  const baseColumns: ColumnsType<Article> = [
    {
      title: "标题",
      dataIndex: "title",
      key: "title",
      align: "center",
      width: 100,
      ellipsis: true,
    },
    {
      title: "摘录",
      dataIndex: "excerpt",
      key: "excerpt",
      align: "center",
      width: 250,
      ellipsis: true,
      render: (text: string) =>
        text || <span className="text-gray-400">无摘录</span>,
    },
    {
      title: "创建时间",
      dataIndex: "created_time",
      key: "created_time",
      align: "center",
      width: 100,
      render: (date: Date) => (
        <span title={new Date(date).toLocaleString()}>{formatToYMD(date)}</span>
      ),
      sorter: (a, b) =>
        new Date(a.created_time).getTime() - new Date(b.created_time).getTime(),
      sortOrder: "descend",
    },
    {
      title: "操作",
      key: "action",
      align: "center",
      width: 180,
      render: (record: Article) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => router.push(`/articles/${record.id}`)}
            className="text-blue-500"
          >
            编辑
          </Button>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => router.push(`/articles/${record.id}/preview`)}
            className="text-green-500"
          >
            预览
          </Button>
          <Popconfirm
            title="确定要删除这篇文章吗?"
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
            disabled={deleteLoadingId === record.id}
          >
            <Button
              type="link"
              icon={<DeleteOutlined />}
              danger
              loading={deleteLoadingId === record.id}
              disabled={deleteLoadingId === record.id}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 🟢 搜索框配置提炼
  const searchInputProps: InputProps = useMemo(
    () => ({
      placeholder: "输入标题或内容关键字搜索",
      onSearch: handleSearch,
      maxLength: 20,
      enterButton: "搜索",
      loading: searchLoading,
      allowClear: true,
      className: "w-full md:w-80",
    }),
    [handleSearch, searchLoading]
  );

  return (
    <div className="p-4 bg-white rounded-lg shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="w-full md:w-auto">
          <Input.Search {...searchInputProps} />
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => router.push("/articles/new")}
          className="w-full md:w-auto"
        >
          新增文章
        </Button>
      </div>
      <Table
        dataSource={articles}
        columns={baseColumns}
        rowKey="id"
        loading={loading}
        pagination={{
          defaultCurrent: 1,
          defaultPageSize: 5,
          showSizeChanger: true,
          pageSizeOptions: ["5", "10", "20", "50"],
          showTotal: (total) => `共 ${total} 条`,
        }}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="暂无文章发表"
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => router.push("/articles/new")}
              >
                创建新文章
              </Button>
            </Empty>
          ),
        }}
        scroll={{ x: 800 }}
      />
    </div>
  );
}
