"use client";

import { TagItem } from "../../../lib/models/Tag";
import {
  Divider,
  Flex,
  Input,
  InputRef,
  message,
  Spin,
  Tag,
  theme,
  Tooltip,
} from "antd";
import { useEffect, useRef, useState, useCallback } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { v4 as uuidv4 } from "uuid";
import Image from "next/image";

// 常量定义
const TAG_INPUT_STYLE: React.CSSProperties = {
  width: 64,
  height: 22,
  marginInlineEnd: 8,
  verticalAlign: "top",
};

const MAX_TAG_LENGTH = 20;
const TAG_EXISTS_ERROR = "标签已存在或不能为空";
const API_ERROR_MESSAGE = {
  FETCH: "获取标签列表失败",
  POST: "添加标签失败",
  PUT: "更新标签失败",
  DELETE: "删除标签失败",
};

// 获取随机颜色
const getRandomHexColor = () => {
  const randomColor = Math.floor(Math.random() * 0xffffff);
  return `#${randomColor.toString(16).padStart(6, "0").toUpperCase()}`;
};

export default function TagsPage() {
  const [tags, setTags] = useState<TagItem[]>([]);
  const { token } = theme.useToken();
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [editingTag, setEditingTag] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false); // 新增保存状态
  const inputRef = useRef<InputRef>(null);
  const editInputRef = useRef<InputRef>(null);
  const [loading, setLoading] = useState(false);

  // 获取标签数据
  const fetchTags = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/tags");
      if (!response.ok) throw new Error(API_ERROR_MESSAGE.FETCH);
      setTags(await response.json());
      setLoading(false);
    } catch (error) {
      console.log(error);
      message.error(API_ERROR_MESSAGE.FETCH);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  // 标签操作逻辑
  const tagOperation = useCallback(
    async (
      method: "POST" | "PUT" | "DELETE",
      urlSuffix: string,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      body: any,
      successMessage: string,
      updateState: (prevTags: TagItem[]) => TagItem[]
    ) => {
      try {
        const response = await fetch(`/api/tags${urlSuffix}`, {
          method,
          headers: { "Content-Type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
        });

        if (!response.ok) throw new Error(API_ERROR_MESSAGE[method]);

        setTags(updateState);
        message.success(successMessage);
        return true;
      } catch (error) {
        console.log(error);
        message.error(API_ERROR_MESSAGE[method]);
        return false;
      }
    },
    []
  );

  // 添加标签
  const addTag = useCallback(
    async (newTag: TagItem) => {
      return tagOperation("POST", "", newTag, "添加标签成功", (prevTags) => [
        ...prevTags,
        newTag,
      ]);
    },
    [tagOperation]
  );

  // 更新标签
  const updateTag = useCallback(
    async (tag: TagItem) => {
      return tagOperation(
        "PUT",
        `/${tag.id}`,
        tag,
        "更新标签成功",
        (prevTags) => prevTags.map((t) => (t.id === tag.id ? tag : t))
      );
    },
    [tagOperation]
  );

  // 删除标签
  const deleteTag = useCallback(
    async (id: string) => {
      return tagOperation(
        "DELETE",
        `/${id}`,
        null,
        "删除标签成功",
        (prevTags) => prevTags.filter((item) => item.id !== id)
      );
    },
    [tagOperation]
  );

  // 输入框焦点管理
  useEffect(() => {
    if (inputVisible) inputRef.current?.focus();
  }, [inputVisible]);

  useEffect(() => {
    if (editingTag) editInputRef.current?.focus();
  }, [editingTag]);

  // 事件处理函数
  const handleClose = useCallback(
    (removedTagId: string) => deleteTag(removedTagId),
    [deleteTag]
  );

  const showInput = useCallback(() => setInputVisible(true), []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value),
    []
  );

  // 解决连按两次回车的问题
  const handleInputConfirm = useCallback(async () => {
    if (isSaving) return; // 防止重复提交

    if (!inputValue.trim()) {
      message.error(TAG_EXISTS_ERROR);
      return;
    }

    const normalizedInput = inputValue.trim();
    const exists = tags.some((tag) => tag.name === normalizedInput);

    if (exists) {
      message.error(TAG_EXISTS_ERROR);
    } else {
      setIsSaving(true); // 开始保存
      try {
        const newTag = {
          id: uuidv4(),
          name: normalizedInput,
          data: new Date(),
        };
        await addTag(newTag);
        setInputVisible(false);
        setInputValue("");
      } finally {
        setIsSaving(false); // 结束保存
      }
    }
  }, [inputValue, tags, addTag, isSaving]);

  const handleEditInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (editingTag) {
        setEditingTag({ ...editingTag, name: e.target.value });
      }
    },
    [editingTag]
  );

  // 编辑标签确认
  const handleEditInputConfirm = useCallback(async () => {
    if (!editingTag?.name.trim()) {
      message.error(TAG_EXISTS_ERROR);
      return;
    }

    const normalizedName = editingTag.name.trim();
    const exists = tags.some(
      (tag) => tag.name === normalizedName && tag.id !== editingTag.id
    );

    if (exists) {
      message.error(TAG_EXISTS_ERROR);
    } else {
      await updateTag({
        id: editingTag.id,
        name: normalizedName,
        data: new Date(),
      });
    }

    setEditingTag(null);
  }, [editingTag, tags, updateTag]);

  // 渲染标签项
  const renderTagItem = (tag: TagItem) => {
    if (editingTag?.id === tag.id) {
      return (
        <Input
          ref={editInputRef}
          key={tag.id}
          size="small"
          style={TAG_INPUT_STYLE}
          value={editingTag.name}
          onChange={handleEditInputChange}
          onBlur={handleEditInputConfirm}
          onPressEnter={handleEditInputConfirm}
        />
      );
    }

    const isLongTag = tag.name.length > MAX_TAG_LENGTH;
    const displayName = isLongTag
      ? `${tag.name.slice(0, MAX_TAG_LENGTH)}...`
      : tag.name;

    const tagElement = (
      <Tag
        key={tag.id}
        closable
        style={{ userSelect: "none" }}
        onClose={() => handleClose(tag.id)}
        color={getRandomHexColor()}
      >
        <span
          onDoubleClick={(e) => {
            e.preventDefault();
            setEditingTag({ id: tag.id, name: tag.name });
          }}
        >
          {displayName}
        </span>
      </Tag>
    );

    return isLongTag ? (
      <Tooltip title={tag.name} key={tag.id}>
        {tagElement}
      </Tooltip>
    ) : (
      tagElement
    );
  };

  return (
    <div>
      <Flex gap="4px 0" align="center">
        <Image src="/提醒.svg" alt="提醒图标" width={20} height={20} priority />
        <span className="ml-2 font-bold text-base text-red-500">
          双击可以修改标签，点X可以删除标签
        </span>
      </Flex>
      <Divider />
      {loading ? (
        <div className="loading-overlay">
          <Spin fullscreen size="large" tip="数据加载中..." />
        </div>
      ) : (
        <Flex gap="4px 0" wrap>
          {tags.map(renderTagItem)}
          {inputVisible ? (
            <Input
              ref={inputRef}
              type="text"
              size="small"
              style={TAG_INPUT_STYLE}
              value={inputValue}
              onChange={handleInputChange}
              onBlur={handleInputConfirm}
              onPressEnter={handleInputConfirm}
              disabled={isSaving} // 保存时禁用输入框
            />
          ) : (
            <Tag
              style={{
                height: 22,
                background: token.colorBgContainer,
                borderStyle: "dashed",
              }}
              icon={<PlusOutlined />}
              onClick={showInput}
            >
              新建标签
            </Tag>
          )}
        </Flex>
      )}
    </div>
  );
}
