const GRID_SIZE = 15;
const INITIAL_SPEED = 280;
const MIN_SPEED = 170;
const SPEED_STEP = 4;
const FOOD_SAFE_MARGIN = 1;
const TEXT_SNAKE_CONTENT = "韩尤物又在歹毒的玩贪吃蛇ing，哈哈哈，我看你最后能不能读完这句话";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const statusElement = document.getElementById("statusText");
const restartButton = document.getElementById("restartButton");
const directionButtons = document.querySelectorAll("[data-direction]");

let snake = [];
let direction = { x: 1, y: 0 };
let queuedDirection = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let gameTimer = null;
let currentSpeed = INITIAL_SPEED;
let isRunning = false;
let isGameOver = false;

initializeGame();

restartButton.addEventListener("click", resetGame);
document.addEventListener("keydown", handleKeyboardInput);
directionButtons.forEach((button) => {
  button.addEventListener("click", () => handleDirectionInput(button.dataset.direction));
});

function initializeGame() {
  snake = [
    { x: 7, y: 7 },
  ];
  direction = { x: 1, y: 0 };
  queuedDirection = { x: 1, y: 0 };
  score = 0;
  currentSpeed = INITIAL_SPEED;
  isRunning = false;
  isGameOver = false;
  placeFood();
  updateScore();
  updateStatus("点击下方方向键开始");
  syncCanvasGrid();
  drawGame();
}
// 方法备注：初始化整局游戏数据，恢复蛇身、方向、分数和初始提示。

function resetGame() {
  stopGameLoop();
  initializeGame();
}
// 方法备注：重新开始按钮调用这里，先停止旧循环，再重置游戏状态。

function startGameLoop() {
  if (gameTimer) {
    clearInterval(gameTimer);
  }

  gameTimer = window.setInterval(stepGame, currentSpeed);
  isRunning = true;
}
// 方法备注：启动主循环，并按照当前速度持续推进蛇移动。

function stopGameLoop() {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }

  isRunning = false;
}
// 方法备注：安全停止当前游戏循环，避免重复计时器叠加。

function stepGame() {
  if (isGameOver) {
    return;
  }

  direction = queuedDirection;
  const nextHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (hasCollision(nextHead)) {
    isGameOver = true;
    stopGameLoop();
    updateStatus(`游戏结束，最终得分 ${score}`);
    drawGame();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 1;
    updateScore();
    placeFood();
    accelerateGame();
    updateStatus("吃到了，继续冲");
  } else {
    snake.pop();
    updateStatus("游戏进行中");
  }

  drawGame();
}
// 方法备注：每一帧推进游戏状态，负责移动、吃食物、碰撞判定和重绘。

function hasCollision(head) {
  const hitWall =
    head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE;
  const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

  return hitWall || hitSelf;
}
// 方法备注：判断蛇头下一步是否撞墙或撞到自己的身体。

function placeFood() {
  let nextFood = null;
  const minIndex = FOOD_SAFE_MARGIN;
  const maxIndex = GRID_SIZE - FOOD_SAFE_MARGIN - 1;

  while (!nextFood) {
    const candidate = {
      x: randomBetween(minIndex, maxIndex),
      y: randomBetween(minIndex, maxIndex),
    };

    const isOnSnake = snake.some(
      (segment) => segment.x === candidate.x && segment.y === candidate.y,
    );

    if (!isOnSnake) {
      nextFood = candidate;
    }
  }

  food = nextFood;
}
// 方法备注：随机生成一个新的食物坐标，并确保它不会刷在蛇身上。

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
// 方法备注：生成指定闭区间内的随机整数，给食物坐标复用。

function accelerateGame() {
  currentSpeed = Math.max(MIN_SPEED, currentSpeed - SPEED_STEP);

  if (isRunning) {
    startGameLoop();
  }
}
// 方法备注：每次吃到食物后略微加速，让后期更有挑战性。

function syncCanvasGrid() {
  const gridPercent = 100 / GRID_SIZE;
  canvas.style.backgroundSize = `${gridPercent}% ${gridPercent}%`;
}
// 方法备注：根据当前格子数量同步画布背景网格，让视觉网格和真实碰撞格一致。

function handleDirectionInput(nextDirection) {
  const directionMap = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const candidate = directionMap[nextDirection];
  if (!candidate) {
    return;
  }

  const isReverse =
    candidate.x === -direction.x && candidate.y === -direction.y;

  if (isReverse) {
    return;
  }

  queuedDirection = candidate;

  if (!isRunning && !isGameOver) {
    updateStatus("开始啦，别撞墙");
    startGameLoop();
  }
}
// 方法备注：处理屏幕方向按钮输入，并阻止蛇立即反向掉头。

function handleKeyboardInput(event) {
  const keyToDirection = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };

  const nextDirection = keyToDirection[event.key];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();
  handleDirectionInput(nextDirection);
}
// 方法备注：兼容键盘方向键，方便你在电脑预览时也能直接玩。

function updateScore() {
  scoreElement.textContent = String(score);
}
// 方法备注：把最新分数同步到页面右上角的分数牌。

function updateStatus(text) {
  statusElement.textContent = text;
}
// 方法备注：更新画布下方的状态提示文案，提示当前进度。

function drawGame() {
  const cellSize = canvas.width / GRID_SIZE;
  context.clearRect(0, 0, canvas.width, canvas.height);

  drawFood(cellSize);
  drawSnake(cellSize);

  if (isGameOver) {
    drawGameOverOverlay();
  }
}
// 方法备注：统一管理每次重绘，依次绘制食物、蛇和结束遮罩。

function drawSnake(cellSize) {
  snake.forEach((segment, index) => {
    const x = segment.x * cellSize;
    const y = segment.y * cellSize;
    const character = getSnakeCharacter(index);
    drawCharacterSegment(x, y, cellSize, character, index === 0);
  });
}
// 方法备注：绘制整条蛇，让蛇按句子逐字显示，蛇头和身体统一使用文字方块表现。

function getSnakeCharacter(index) {
  return TEXT_SNAKE_CONTENT[index] || TEXT_SNAKE_CONTENT[TEXT_SNAKE_CONTENT.length - 1];
}
// 方法备注：根据蛇身位置返回当前该显示的字符，长度超出时保持最后一个字。

function drawCharacterSegment(x, y, cellSize, character, isHead) {
  const padding = Math.max(2, cellSize * 0.08);
  const radius = Math.max(8, cellSize * 0.22);
  const fillColor = isHead ? "#ff8a5b" : "#173554";
  const strokeColor = isHead ? "#ffd7bf" : "#7fe9ff";
  const fontSize = Math.max(14, cellSize * 0.42);

  context.fillStyle = fillColor;
  context.strokeStyle = strokeColor;
  context.lineWidth = Math.max(2, cellSize * 0.08);
  roundRect(
    context,
    x + padding,
    y + padding,
    cellSize - padding * 2,
    cellSize - padding * 2,
    radius,
  );
  context.fill();
  context.stroke();

  context.fillStyle = "#fdfcf7";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `bold ${fontSize}px "PingFang SC", "Hiragino Sans GB", sans-serif`;
  context.fillText(character, x + cellSize / 2, y + cellSize / 2 + 1);
}
// 方法备注：绘制单个文字蛇块，给字符加底色和描边，确保在手机上也足够清楚。

function drawFood(cellSize) {
  const centerX = food.x * cellSize + cellSize / 2;
  const centerY = food.y * cellSize + cellSize / 2;
  const innerRadius = Math.max(5, cellSize * 0.18);
  const outerRadius = Math.max(8, cellSize * 0.28);
  const lineWidth = Math.max(2, cellSize * 0.08);

  context.beginPath();
  context.fillStyle = "#ffd166";
  context.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
  context.fill();

  context.beginPath();
  context.strokeStyle = "#ff8c42";
  context.lineWidth = lineWidth;
  context.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
  context.stroke();
}
// 方法备注：绘制食物圆点，让它在深色棋盘上足够醒目。

function drawGameOverOverlay() {
  context.fillStyle = "rgba(5, 8, 14, 0.56)";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.font = "bold 26px Trebuchet MS";
  context.fillText("游戏结束", canvas.width / 2, canvas.height / 2 - 10);

  context.font = "18px Trebuchet MS";
  context.fillText("点击重新开始再来一局", canvas.width / 2, canvas.height / 2 + 24);
}
// 方法备注：游戏结束时盖上一层提示信息，提醒用户重新开始。

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
// 方法备注：复用的圆角路径工具，方便蛇身和蛇头裁切时保持统一圆角。
