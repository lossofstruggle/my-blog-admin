"use client";
import { useCallback, useEffect, useState, useMemo } from "react";
import {
  Table,
  Button,
  Input,
  message,
  Popconfirm,
  Space,
  Empty,
  InputProps,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { Question } from "../../../lib/models/Question";
import debounce from "lodash/debounce";
import { formatToYMD } from "@/lib/utils/date";

// 🔵 抽取网络请求逻辑到独立函数
const fetchQuestionsData = async (keyword?: string) => {
  const url = keyword
    ? `/api/questions?keyword=${encodeURIComponent(keyword)}`
    : "/api/questions";
  const response = await fetch(url);
  if (!response.ok) throw new Error("获取问题列表失败");
  return response.json();
};

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  // 🟢 改用对象字面量类型，语义更清晰
  const [operationLoading, setOperationLoading] = useState<{
    search: boolean;
    deleteId: string | null;
  }>({
    search: false,
    deleteId: null,
  });
  const router = useRouter();

  // 🔵 网络请求核心逻辑
  const fetchQuestions = useCallback(async (keyword?: string) => {
    setLoading(true);
    try {
      const data = await fetchQuestionsData(keyword);
      setQuestions(data);
    } catch (error) {
      message.error("获取问题列表失败");
      console.error("[QuestionsPage] fetch failed:", error);
    } finally {
      setLoading(false);
      setOperationLoading((prev) => ({ ...prev, search: false }));
    }
  }, []);

  // 🟢 防抖依赖明确化，避免闭包问题
  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        if (value.trim()) fetchQuestions(value);
        else fetchQuestions(); // 空搜索时加载全部
      }, 500),
    [fetchQuestions]
  );

  // 🔵 搜索逻辑纯函数化
  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.trim();
      setOperationLoading((prev) => ({ ...prev, search: true }));
      debouncedSearch(value);
    },
    [debouncedSearch]
  );

  // 🔵 删除逻辑独立封装
  const handleDelete = useCallback(async (id: string) => {
    setOperationLoading((prev) => ({ ...prev, deleteId: id }));
    try {
      const response = await fetch(`/api/questions/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("删除失败");

      setQuestions((prev) => prev.filter((item) => item.id !== id));
      message.success("问题删除成功");
    } catch (error) {
      message.error("删除失败，请重试");
      console.error("[QuestionsPage] delete failed:", error);
    } finally {
      setOperationLoading((prev) => ({ ...prev, deleteId: null }));
    }
  }, []);

  // 🟢 columns 配置项静态化（非依赖变化项提取到 useMemo 外）
  const baseColumns: ColumnsType<Question> = [
    {
      title: "问题",
      dataIndex: "title",
      key: "title",
      align: "center",
      ellipsis: true,
      width: 350,
    },
    {
      title: "分类",
      dataIndex: "tags",
      key: "tags",
      align: "center",
      ellipsis: true,
      width: 60,
    },
    {
      title: "创建时间",
      dataIndex: "date",
      key: "date",
      align: "center",
      render: (date: Date) => (
        <span title={new Date(date).toLocaleString()}>{formatToYMD(date)}</span>
      ),
      sorter: (a, b) =>
        new Date(a.created_time).getTime() - new Date(b.created_time).getTime(),
      width: 80,
    },
    {
      title: "操作",
      key: "action",
      width: 170,
      align: "center",
      render: (record: Question) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => router.push(`/questions/${record.id}`)}
          >
            修改
          </Button>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => router.push(`/questions/${record.id}/preview`)}
          >
            查看
          </Button>
          <Popconfirm
            title="确定删除这条问题吗?"
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
            disabled={operationLoading.deleteId === record.id}
          >
            <Button
              type="link"
              icon={<DeleteOutlined />}
              danger
              loading={operationLoading.deleteId === record.id}
              disabled={operationLoading.deleteId === record.id}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 🔵 初始化逻辑清晰化
  useEffect(() => {
    fetchQuestions();
    return () => {
      debouncedSearch.cancel(); // 清理防抖副作用
    };
  }, [fetchQuestions, debouncedSearch]);

  // 🟢 提炼 Input.Search 配置，提升可读性
  const searchInputProps: InputProps = useMemo(
    () => ({
      placeholder: "搜索问题",
      onSearch: (value: string) =>
        handleSearch({
          target: { value },
        } as React.ChangeEvent<HTMLInputElement>),
      className: "w-full md:w-80",
      allowClear: true,
      enterButton: "搜索",
      maxLength: 20,
      loading: operationLoading.search,
    }),
    [handleSearch, operationLoading.search]
  );

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <div className="flex flex-col md:flex-row justify-between gap-3 mb-4">
        <div className="w-full md:w-auto">
          <Input.Search {...searchInputProps} />
        </div>
        <div className="w-full md:w-auto">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push("/questions/new")}
            className="w-full md:w-auto"
          >
            新增问题
          </Button>
        </div>
      </div>

      <Table
        dataSource={questions}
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
              description="暂无问题数据"
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => router.push("/questions/new")}
              >
                创建新问题
              </Button>
            </Empty>
          ),
        }}
        scroll={{ x: 800 }}
      />
    </div>
  );
}
