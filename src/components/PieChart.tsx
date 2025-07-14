"use client";
import React from "react";
import ReactECharts from "echarts-for-react";

export default function PieChart() {
  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{a} <br/>{b}: {c} ({d}%)"
    },
    legend: {
      orient: "vertical",
      right: 10,
      top: "center",
      data: ["前端", "后端", "数据库", "DevOps", "算法"]
    },
    series: [
      {
        name: "标签分布",
        type: "pie",
        radius: ["40%", "70%"],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: "#fff",
          borderWidth: 2
        },
        label: {
          show: false,
          position: "center"
        },
        emphasis: {
          label: {
            show: true,
            fontSize: "14",
            fontWeight: "bold"
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 35, name: "前端", itemStyle: { color: "#3b82f6" } },
          { value: 25, name: "后端", itemStyle: { color: "#10b981" } },
          { value: 20, name: "数据库", itemStyle: { color: "#f59e0b" } },
          { value: 12, name: "DevOps", itemStyle: { color: "#ef4444" } },
          { value: 8, name: "算法", itemStyle: { color: "#8b5cf6" } }
        ]
      }
    ]
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: "100%", width: "100%" }}
      opts={{ renderer: "svg" }}
    />
  );
};

