import React, { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 120;
const MIN_SPEED = 50;
const SPEED_DECREMENT = 2; // Milliseconds to subtract per food eaten

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  
  const directionRef = useRef(direction);
  const latestDirectionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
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
    latestDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    setFood(generateFood(INITIAL_SNAKE));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' '].includes(e.key) || e.key.toLowerCase() === 'w') {
        e.preventDefault();
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused(p => !p);
        if (!hasStarted) setHasStarted(true);
        return;
      }

      if (isPaused || gameOver) return;

      const currentDir = latestDirectionRef.current;
      let newDir = currentDir;

      const key = e.key.toLowerCase();
      if ((key === 'arrowup' || key === 'w') && currentDir.y !== 1) newDir = { x: 0, y: -1 };
      else if ((key === 'arrowdown' || key === 's') && currentDir.y !== -1) newDir = { x: 0, y: 1 };
      else if ((key === 'arrowleft' || key === 'a') && currentDir.x !== 1) newDir = { x: -1, y: 0 };
      else if ((key === 'arrowright' || key === 'd') && currentDir.x !== -1) newDir = { x: 1, y: 0 };

      directionRef.current = newDir;
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, gameOver, hasStarted]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const currentSpeed = Math.max(MIN_SPEED, INITIAL_SPEED - score * SPEED_DECREMENT);

    const gameLoop = setInterval(() => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        latestDirectionRef.current = currentDir;
        
        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        // Wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          setHighScore(h => Math.max(h, score));
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setHighScore(h => Math.max(h, score));
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); 
        }

        return newSnake;
      });
    }, currentSpeed);

    return () => clearInterval(gameLoop);
  }, [isPaused, gameOver, food, score, generateFood]);

  return (
    <div className="w-full max-w-2xl bg-black border-4 border-cyan p-4 sm:p-6 shadow-[8px_8px_0px_#ff00ff]">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between w-full mb-6 text-2xl md:text-3xl font-bold tracking-widest border-b-4 border-magenta pb-4">
        <div className="text-cyan animate-pulse">
          [SCORE:{score.toString().padStart(4, '0')}]
        </div>
        <div className="text-magenta">
          [HIGH:{highScore.toString().padStart(4, '0')}]
        </div>
      </div>

      {/* Game Board */}
      <div 
        className="grid border-4 border-magenta bg-black relative mx-auto"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          width: '100%',
          aspectRatio: '1/1',
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isFood = food.x === x && food.y === y;
          const isSnakeHead = snake[0].x === x && snake[0].y === y;
          const isSnakeBody = snake.some((s, idx) => idx !== 0 && s.x === x && s.y === y);

          return (
            <div 
              key={i} 
              className={`
                w-full h-full border-[0.5px] border-cyan/10
                ${isFood ? 'bg-magenta shadow-[0_0_15px_#ff00ff] animate-pulse border-none scale-90' : ''}
                ${isSnakeHead ? 'bg-white border-white scale-110 z-10' : ''}
                ${isSnakeBody ? 'bg-cyan border-none' : ''}
              `}
            />
          );
        })}

        {/* Overlay Menus */}
        {(!hasStarted || gameOver || (isPaused && hasStarted && !gameOver)) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-8 border-dashed border-magenta m-2 sm:m-4 p-4 text-center">
            {gameOver ? (
              <div className="glitch-wrapper">
                <h2 className="text-5xl md:text-7xl font-black text-red-500 mb-4 glitch tracking-widest" data-text="FATAL_ERR">FATAL_ERR</h2>
                <p className="text-cyan text-2xl md:text-3xl mb-8">SYS_COLLISION // SCORE: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-8 py-4 bg-magenta text-black hover:bg-cyan hover:text-magenta text-3xl font-bold uppercase transition-none border-4 border-cyan hover:border-magenta"
                >
                  {'>'} REBOOT_DSK
                </button>
              </div>
            ) : !hasStarted ? (
              <div>
                <button 
                  onClick={resetGame}
                  className="px-8 py-4 bg-cyan text-black hover:bg-magenta hover:text-white text-3xl font-bold uppercase transition-none border-4 border-magenta cursor-pointer animate-pulse"
                >
                  {'>'} INIT_HACK
                </button>
                <p className="mt-8 text-magenta text-2xl tracking-widest">[ W,A,S,D | SPACE ]</p>
              </div>
            ) : (
              <div>
                <h2 className="text-5xl font-bold text-cyan mb-8 tracking-widest">SYS_PAUSED</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-8 py-4 bg-magenta text-black hover:bg-cyan hover:text-black text-3xl font-bold uppercase transition-none border-4 border-cyan"
                >
                  {'>'} RESUME_OP
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
