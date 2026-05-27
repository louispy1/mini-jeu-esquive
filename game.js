const gameArea = document.getElementById("gameArea");
const player = document.getElementById("player");
const scoreElement = document.getElementById("score");
const restartButton = document.getElementById("restartButton");
const message = document.getElementById("message");

const playerSize = 42;
const playerBottom = 18;
const playerSpeed = 7;

let playerX = 0;
let score = 0;
let obstacles = [];
let keys = {
  left: false,
  right: false,
};
let gameOver = false;
let lastObstacleTime = 0;
let animationId = null;

function startGame() {
  clearObstacles();

  const areaWidth = gameArea.clientWidth;
  playerX = (areaWidth - playerSize) / 2;
  score = 0;
  obstacles = [];
  gameOver = false;
  lastObstacleTime = performance.now();

  scoreElement.textContent = score;
  message.classList.add("hidden");
  movePlayer();
  gameArea.focus();

  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  animationId = requestAnimationFrame(gameLoop);
}

function gameLoop(time) {
  if (gameOver) {
    return;
  }

  updatePlayerPosition();
  createObstacleWhenNeeded(time);
  updateObstacles();

  animationId = requestAnimationFrame(gameLoop);
}

function updatePlayerPosition() {
  if (keys.left) {
    movePlayerBy(-playerSpeed);
  }

  if (keys.right) {
    movePlayerBy(playerSpeed);
  }
}

function movePlayerBy(distance) {
  const areaWidth = gameArea.clientWidth;
  playerX += distance;

  if (playerX < 0) {
    playerX = 0;
  }

  if (playerX > areaWidth - playerSize) {
    playerX = areaWidth - playerSize;
  }

  movePlayer();
}

function movePlayer() {
  player.style.left = `${playerX}px`;
  player.style.bottom = `${playerBottom}px`;
}

function createObstacleWhenNeeded(time) {
  const delay = Math.max(420, 1000 - score * 5);

  if (time - lastObstacleTime < delay) {
    return;
  }

  lastObstacleTime = time;
  createObstacle();
}

function createObstacle() {
  const obstacle = document.createElement("div");
  const size = randomNumber(28, 52);
  const areaWidth = gameArea.clientWidth;
  const x = randomNumber(0, areaWidth - size);

  obstacle.classList.add("obstacle");
  obstacle.style.width = `${size}px`;
  obstacle.style.height = `${size}px`;
  obstacle.style.left = `${x}px`;
  obstacle.style.top = `-${size}px`;

  gameArea.appendChild(obstacle);

  obstacles.push({
    element: obstacle,
    x,
    y: -size,
    size,
    speed: randomNumber(3, 6) + score / 80,
  });
}

function updateObstacles() {
  const areaHeight = gameArea.clientHeight;

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obstacle = obstacles[i];
    obstacle.y += obstacle.speed;
    obstacle.element.style.top = `${obstacle.y}px`;

    if (hasCollision(obstacle)) {
      endGame();
      return;
    }

    if (obstacle.y > areaHeight) {
      obstacle.element.remove();
      obstacles.splice(i, 1);
      addPoint();
    }
  }
}

function hasCollision(obstacle) {
  const areaHeight = gameArea.clientHeight;
  const playerTop = areaHeight - playerBottom - playerSize;
  const playerRight = playerX + playerSize;
  const playerBottomEdge = playerTop + playerSize;
  const obstacleRight = obstacle.x + obstacle.size;
  const obstacleBottom = obstacle.y + obstacle.size;

  return (
    playerX < obstacleRight &&
    playerRight > obstacle.x &&
    playerTop < obstacleBottom &&
    playerBottomEdge > obstacle.y
  );
}

function addPoint() {
  score += 1;
  scoreElement.textContent = score;
}

function endGame() {
  gameOver = true;
  message.classList.remove("hidden");

  if (animationId) {
    cancelAnimationFrame(animationId);
  }
}

function clearObstacles() {
  document.querySelectorAll(".obstacle").forEach((obstacle) => {
    obstacle.remove();
  });
}

function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    keys.left = true;
    movePlayerBy(-playerSpeed);
    event.preventDefault();
  }

  if (event.key === "ArrowRight") {
    keys.right = true;
    movePlayerBy(playerSpeed);
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft") {
    keys.left = false;
  }

  if (event.key === "ArrowRight") {
    keys.right = false;
  }
});

restartButton.addEventListener("click", startGame);
window.addEventListener("resize", startGame);

startGame();
