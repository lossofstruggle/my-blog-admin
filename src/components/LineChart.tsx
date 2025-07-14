"use client";
import React from "react";
import ReactECharts from "echarts-for-react";

export default function LineChart() {
  const option = {
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: "10%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    },
    yAxis: {
      type: "value",
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(255, 255, 255, 0.9)",
      borderColor: "#e5e7eb",
      borderWidth: 1,
      textStyle: {
        color: "#333",
      },
    },
    series: [
      {
        name: "技术文章",
        type: "line",
        data: [12, 15, 8, 22, 18, 10, 14],
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#3b82f6",
        },
        itemStyle: {
          color: "#3b82f6",
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: "rgba(59, 130, 246, 0.5)",
              },
              {
                offset: 1,
                color: "rgba(59, 130, 246, 0.1)",
              },
            ],
          },
        },
      },
      {
        name: "问题记录",
        type: "line",
        data: [5, 8, 10, 6, 12, 7, 9],
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#f97316",
        },
        itemStyle: {
          color: "#f97316",
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: "rgba(249, 115, 22, 0.5)",
              },
              {
                offset: 1,
                color: "rgba(249, 115, 22, 0.1)",
              },
            ],
          },
        },
      },
    ],
    legend: {
      data: ["技术文章", "问题记录"],
      bottom: 0,
    },
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: "100%", width: "100%" }}
      opts={{ renderer: "svg" }}
    />
  );
}
