import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Terminal, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const directionRef = useRef(direction);
  directionRef.current = direction;

  const generateFood = useCallback((currentSnake: { x: number, y: number }[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    onScoreChange(0);
    setIsPlaying(true);
    if (containerRef.current) {
      containerRef.current.focus();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (isPlaying && !gameOver) {
          e.preventDefault();
        }
      }
      
      if (!isPlaying || gameOver) return;

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, gameOver]);

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y
        };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, 70);
    return () => clearInterval(intervalId);
  }, [isPlaying, gameOver, food, score, onScoreChange, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw glitchy grid
    ctx.strokeStyle = '#003333';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw food (Magenta block)
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    // Add a cyan glitch artifact to food
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(food.x * CELL_SIZE + 2, food.y * CELL_SIZE - 2, CELL_SIZE - 10, 4);

    // Draw snake (Cyan blocks)
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? '#ffffff' : '#00ffff';
      
      // Raw blocky snake, no smooth trails
      ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
      
      // Occasional glitch artifacts on body
      if (Math.random() > 0.9) {
         ctx.fillStyle = '#ff00ff';
         ctx.fillRect(segment.x * CELL_SIZE - 2, segment.y * CELL_SIZE + 2, 4, CELL_SIZE);
      }
    });

  }, [snake, food]);

  return (
    <div 
      ref={containerRef}
      tabIndex={0}
      className="relative flex flex-col items-center justify-center p-6 bg-black border-4 border-[#0ff] shadow-[8px_8px_0px_#f0f] outline-none focus:border-[#fff] transition-none"
    >
      <div className="absolute top-2 left-4 text-[#0ff] font-pixel text-xl tracking-widest">
        DATA_YIELD: {score.toString().padStart(4, '0')}
      </div>
      
      <canvas
        ref={canvasRef}
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        className="mt-10 border-2 border-[#f0f] bg-black"
      />

      {(!isPlaying || gameOver) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-10">
          {gameOver && (
            <div className="text-center mb-6">
              <h2 className="text-2xl md:text-3xl font-pixel text-[#f0f] mb-2 glitch" data-text="FATAL_ERR">
                FATAL_ERR
              </h2>
              <p className="text-[#0ff] font-sans text-xl">COLLISION_DETECTED</p>
            </div>
          )}
          <button
            onClick={resetGame}
            className="flex items-center gap-3 px-6 py-4 bg-black border-2 border-[#0ff] text-[#0ff] font-pixel text-sm uppercase hover:bg-[#0ff] hover:text-black shadow-[4px_4px_0px_#f0f] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
          >
            {gameOver ? <RotateCcw size={18} /> : <Terminal size={18} />}
            <span>{gameOver ? 'REBOOT_SYS' : 'EXECUTE_RUN'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
