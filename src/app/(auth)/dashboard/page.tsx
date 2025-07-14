"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// 游戏配置
const GAME_CONFIG = {
  initialTime: 30, // 初始时间(秒)
  initialScore: 0, // 初始分数
  colorList: [
    { name: "红色", value: "#ef4444" },
    { name: "蓝色", value: "#3b82f6" },
    { name: "绿色", value: "#22c55e" },
    { name: "黄色", value: "#eab308" },
    { name: "紫色", value: "#8b5cf6" },
    { name: "粉色", value: "#ec4899" },
  ],
  buttonCount: 4, // 每次显示的按钮数量
  difficultyIncrease: 10, // 每得多少分增加难度
};

// 颜色名称类型定义
type ColorName = "红色" | "蓝色" | "绿色" | "黄色" | "紫色" | "粉色";

const ColorClickGame: React.FC = () => {
  // 游戏状态
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'over'>('ready');
  const [timeLeft, setTimeLeft] = useState(GAME_CONFIG.initialTime);
  const [score, setScore] = useState(GAME_CONFIG.initialScore);
  const [targetColor, setTargetColor] = useState<ColorName>("红色");
  const [buttons, setButtons] = useState<Array<{name: ColorName; value: string}>>([]);
  const [message, setMessage] = useState("点击开始游戏");
  const [speed, setSpeed] = useState(1500); // 按钮刷新速度(ms)

  // 计时器引用
  const gameTimerRef = useRef<NodeJS.Timeout | null>(null);
  const buttonTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 生成随机按钮组
  const generateButtons = useCallback(() => {
    // 从颜色列表中随机选择buttonCount个颜色
    const shuffled = [...GAME_CONFIG.colorList].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, GAME_CONFIG.buttonCount).map(c => ({
      name: c.name as ColorName,
      value: c.value
    }));
    setButtons(selected);

    // 随机选择目标颜色(从选中的按钮中)
    const randomTarget = selected[Math.floor(Math.random() * selected.length)];
    setTargetColor(randomTarget.name);
  }, []);

  // 开始游戏
  const startGame = useCallback(() => {
    // 重置游戏状态
    setGameState('playing');
    setTimeLeft(GAME_CONFIG.initialTime);
    setScore(GAME_CONFIG.initialScore);
    setSpeed(1500);
    setMessage("点击与文字颜色相同的按钮!");
    
    // 生成初始按钮
    generateButtons();

    // 启动倒计时
    if (gameTimerRef.current) clearInterval(gameTimerRef.current);
    gameTimerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // 时间到，游戏结束
          setGameState('over');
          setMessage(`游戏结束! 最终得分: ${score}`);
          if (gameTimerRef.current) clearInterval(gameTimerRef.current);
          if (buttonTimerRef.current) clearInterval(buttonTimerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // 定时刷新按钮
    if (buttonTimerRef.current) clearInterval(buttonTimerRef.current);
    buttonTimerRef.current = setInterval(generateButtons, speed);
  }, [generateButtons, score, speed]);

  // 处理按钮点击
  const handleButtonClick = useCallback((colorName: ColorName) => {
    if (gameState !== 'playing') return;

    // 检查是否点击了正确的颜色
    if (colorName === targetColor) {
      // 正确：加分
      setScore(prev => {
        const newScore = prev + 10;
        // 每得一定分数增加难度(加快按钮刷新速度)
        if (newScore % GAME_CONFIG.difficultyIncrease === 0) {
          setSpeed(prevSpeed => Math.max(500, prevSpeed - 100)); // 最低500ms
          
          // 重新设置按钮刷新计时器
          if (buttonTimerRef.current) {
            clearInterval(buttonTimerRef.current);
            buttonTimerRef.current = setInterval(generateButtons, speed - 100);
          }
        }
        return newScore;
      });
      setMessage("正确! 继续加油!");
    } else {
      // 错误：减时间
      setTimeLeft(prev => Math.max(0, prev - 2));
      setMessage("错误! 注意颜色!");
    }

    // 立即刷新按钮
    generateButtons();
  }, [gameState, targetColor, generateButtons, speed]);

  // 清理计时器
  useEffect(() => {
    return () => {
      if (gameTimerRef.current) clearInterval(gameTimerRef.current);
      if (buttonTimerRef.current) clearInterval(buttonTimerRef.current);
    };
  }, []);

  // 难度变化时更新计时器
  useEffect(() => {
    if (gameState === 'playing' && buttonTimerRef.current) {
      clearInterval(buttonTimerRef.current);
      buttonTimerRef.current = setInterval(generateButtons, speed);
    }
  }, [speed, gameState, generateButtons]);

  // 游戏UI动画变体
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.3 } }
  };

  const buttonVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col items-center justify-center p-4">
      {/* 游戏标题 */}
      <motion.header 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="text-center mb-8"
      >
        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-2">
          颜色点击挑战
        </h1>
        <p className="text-slate-600 max-w-md">
          在限定时间内，点击与上方文字颜色相同的按钮，考验你的反应速度！
        </p>
      </motion.header>

      {/* 游戏主容器 */}
      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 md:p-8"
      >
        {/* 游戏状态显示 */}
        <div className="flex justify-between items-center mb-6">
          <div className="bg-slate-100 px-4 py-2 rounded-lg">
            <span className="text-slate-700 font-medium">时间: </span>
            <span className="text-rose-600 font-bold text-xl">
              {timeLeft}s
            </span>
          </div>
          <div className="bg-slate-100 px-4 py-2 rounded-lg">
            <span className="text-slate-700 font-medium">得分: </span>
            <span className="text-emerald-600 font-bold text-xl">
              {score}
            </span>
          </div>
        </div>

        {/* 目标颜色提示 */}
        <div className="text-center my-8 p-6 bg-slate-50 rounded-xl">
          <p className="text-2xl md:text-3xl font-bold" style={{ color: GAME_CONFIG.colorList.find(c => c.name === targetColor)?.value }}>
            {targetColor}
          </p>
          <p className="mt-4 text-slate-500">{message}</p>
        </div>

        {/* 按钮区域 */}
        <AnimatePresence mode="wait">
          <div className="grid grid-cols-2 gap-4 mb-8">
            {buttons.map((color, index) => (
              <motion.button
                key={index}
                variants={buttonVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                transition={{ delay: index * 0.05 }}
                className="p-6 rounded-xl text-white font-bold text-lg shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"
                style={{ backgroundColor: color.value }}
                onClick={() => handleButtonClick(color.name)}
                disabled={gameState !== 'playing'}
              >
                {color.name}
              </motion.button>
            ))}
          </div>
        </AnimatePresence>

        {/* 控制按钮 */}
        <div className="text-center">
          {gameState !== 'playing' ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-bold text-lg shadow-md hover:shadow-lg transition-all"
              onClick={startGame}
            >
              {gameState === 'ready' ? '开始游戏' : '再来一次'}
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 bg-slate-600 text-white rounded-lg font-bold text-lg shadow-md hover:shadow-lg transition-all"
              onClick={() => {
                setGameState('over');
                setMessage(`游戏结束! 最终得分: ${score}`);
                if (gameTimerRef.current) clearInterval(gameTimerRef.current);
                if (buttonTimerRef.current) clearInterval(buttonTimerRef.current);
              }}
            >
              结束游戏
            </motion.button>
          )}
        </div>
      </motion.main>

      {/* 游戏说明 */}
      <motion.footer
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mt-8 text-center text-slate-500 text-sm max-w-md"
      >
        <p>游戏规则：点击与上方文字颜色相同的按钮，正确加10分，错误减2秒</p>
        <p className="mt-1">随着分数增加，按钮刷新速度会加快，挑战你的极限！</p>
      </motion.footer>
    </div>
  );
};

export default ColorClickGame;