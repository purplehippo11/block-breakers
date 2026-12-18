// Block Breakers — p5.js version of breakout_2025 (originally written in Processing).
// The code follows the original line by line wherever it can.

const BALL_RADIUS = 8;
const BALL_DIAMETER = BALL_RADIUS * 2;
let PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 10;
const BRICK_WIDTH = 44;
const BRICK_HEIGHT = 20;

let ball;

// List of brick arrays, one per level
let levels = [];

let currentLevel = 0;
let hasGameStarted = false;
let isGameOver = false;
let didWin = false;
let paddleX;
let paddleY;

// Possible types of circle-rect collisions:
const NO_COLLISION = 0;
const VER_COLLISION = 1;
const HOR_COLLISION = 2;
const COR_COLLISION = 3;

let backgroundImg;
let start_screen;
let game_over_screen;
let game_win_screen;
let game_font;
let brick_sound;
let boing_sound;
let winning_sound;
let losing_sound;
let paddle_collide;
let x = 0;
let x1 = 0;
let x2 = 0;
let x3 = 0;
let x4 = 0;
let x5 = 0;
let counter = 0;

// Small stand-in for Processing's SoundFile so the game code below reads the same.
class SoundFile {
  constructor(path) {
    this.audio = new Audio(path);
    this.audio.preload = "auto";
    this.volume = 1;
  }
  play() {
    const copy = this.audio.cloneNode();
    copy.volume = this.volume;
    copy.play().catch(() => {});
  }
  amp(v) {
    this.volume = v;
  }
}

function preload() {
  backgroundImg = loadImage("data/background.png");
  start_screen = loadImage("data/startScreen.png");
  game_over_screen = loadImage("data/gameOver.png");
  game_win_screen = loadImage("data/gameWin.png");
  game_font = loadFont("data/ARCADECLASSIC.TTF");
}

function setup() {
  createCanvas(480, 480).parent("game");

  // Initial ball position
  ball = new Ball(width / 2, height - PADDLE_HEIGHT - BALL_RADIUS);

  paddleX = width / 2 - Math.floor(PADDLE_WIDTH / 2);
  paddleY = height - PADDLE_HEIGHT;

  setupLevels();

  brick_sound = new SoundFile("data/brickSound.wav");
  boing_sound = new SoundFile("data/boingSound.mp3");
  winning_sound = new SoundFile("data/winSound.mp3");
  losing_sound = new SoundFile("data/loseSound.mp3");
  paddle_collide = new SoundFile("data/paddleCollide.mp3");
}

function setupLevels() {
  // load the level bricks into the levels list
  const level1 = new Array(50).fill(null);

  // create the red bricks
  for (let i = 0; i < 10; i++) {
    level1[i] = new Brick(x, 0, color(255, 0, 0));
    x = x + 49;
  }

  // create the orange bricks
  for (let i = 0; i < 10; i++) {
    level1[i + 10] = new Brick(x2, 25, color(255, 165, 0));
    x2 = x2 + 49;
  }

  // create the yellow bricks
  for (let i = 0; i < 10; i++) {
    level1[i + 20] = new Brick(x3, 50, color(255, 255, 0));
    x3 = x3 + 49;
  }

  // create the green bricks
  for (let i = 0; i < 10; i++) {
    level1[i + 30] = new Brick(x4, 75, color(0, 255, 0));
    x4 = x4 + 49;
  }

  // create the blue bricks
  for (let i = 0; i < 10; i++) {
    level1[i + 40] = new Brick(x5, 100, color(0, 0, 255));
    x5 = x5 + 49;
  }

  // add the bricks to the level
  levels.push(level1);
}

function draw() {
  // Secret cheat: hold ALT (Option on a Mac) for a wider paddle and a faster ball
  if (keyIsPressed && keyCode === ALT) {
    PADDLE_WIDTH = PADDLE_WIDTH + 18;
    ball.SpeedHax();
  }

  if (!hasGameStarted) {
    drawGameStartScreen();
  } else if (!isGameOver) {
    drawGamePlayScreen();
    textFont(game_font);
    textSize(24);
    fill(255);
    text("Score ", 15, 460);
    text(counter, 90, 460);
  } else if (didWin) {
    drawGameWinScreen();
  } else {
    drawGameOverScreen();
  }
}

function drawGameStartScreen() {
  image(start_screen, 0, 0);
  textFont(game_font);
  textSize(100);
  fill(255, 0, 0);
  text("Block", 110, 175);
  fill(0, 0, 255);
  text("breakers", 30, 245);
  fill(255);
  textSize(24);
  text("click  to  start", 150, 380);
}

function drawGameOverScreen() {
  image(game_over_screen, 0, 0);
  textFont(game_font);
  textSize(128);
  fill(255, 0, 0);
  text("You", 130, 160);
  text("LOST! ", 90, 260);
  fill(255);
  textSize(24);
  text("click  to  restart", 150, 380);
}

function drawGameWinScreen() {
  image(game_win_screen, 0, 0);
  textFont(game_font);
  textSize(128);
  fill(255, 255, 0);
  text("You", 130, 160);
  fill(244, 89, 157);
  text("WON! ", 120, 260);
  fill(255);
  textSize(24);
  text("click  to  restart", 150, 380);
}

function drawGamePlayScreen() {
  image(backgroundImg, 0, 0);

  // Draw the ball.
  ball.drawBall();

  // Draw the paddle.
  fill(165, 42, 42);
  rect(paddleX, paddleY, PADDLE_WIDTH, PADDLE_HEIGHT);

  // Draw the bricks
  const bricks = levels[currentLevel];
  for (let b = 0; b < bricks.length; b++) {
    if (bricks[b] !== null) {
      bricks[b].drawBrick();
    }
  }

  if (isOutOfBounds()) {
    gameOver(false);
  } else if (areAllBricksBroken()) {
    gameOver(true);
  }

  if (didHitSide()) {
    ball.reverseSpeedX();
  } else if (didHitTop()) {
    ball.reverseSpeedY();
  }

  // check for brick collisions
  const hit = checkForCollisions(ball);

  if (hit === VER_COLLISION) {
    ball.reverseSpeedY();
  } else if (hit === HOR_COLLISION) {
    ball.reverseSpeedX();
  } else if (hit === COR_COLLISION) {
    ball.reverseSpeedX();
    ball.reverseSpeedY();
  }

  // check for paddle collision
  if (isBallCollidingWithPaddle(ball)) {
    paddle_collide.play();
    ball.reverseSpeedY();
  }
}

function mouseMoved() {
  const mx = Math.round(mouseX);
  paddleX = mx - Math.floor(PADDLE_WIDTH / 2);

  if (!hasGameStarted) {
    ball.setX(mx);
  }
}

function mouseReleased() {
  if (!hasGameStarted) {
    ball.setSpeedX(8);
    ball.setSpeedY(-3);
    hasGameStarted = true;
  }
}

function mousePressed() {
  if (isGameOver || didWin) {
    restartGame();
  }
}

function keyPressed() {
  // Stop the browser from using the ALT key for its own menus
  if (keyCode === ALT) return false;
}

function didHitSide() {
  if (ball.getX() >= width || ball.getX() <= ball.getRadius()) {
    boing_sound.amp(0.4);
    boing_sound.play();
    return true;
  }
  return false;
}

function didHitTop() {
  if (ball.getY() <= ball.getRadius()) {
    boing_sound.play();
    return true;
  }
  return false;
}

function isOutOfBounds() {
  return ball.getY() >= height;
}

function isBallCollidingWithPaddle(ball) {
  return isBallCollidingWithRect(ball, paddleX, paddleY, PADDLE_WIDTH, PADDLE_HEIGHT) !== NO_COLLISION;
}

/**
 * Checks every brick. If one has been hit, removes it and returns the type of
 * collision (HOR_COLLISION, VER_COLLISION, or COR_COLLISION). Otherwise
 * returns NO_COLLISION.
 */
function checkForCollisions(ball) {
  const level = levels[currentLevel];

  for (let i = 0; i < level.length; i++) {
    const b = level[i];

    if (b !== null) {
      const collision = isBallCollidingWithRect(ball, b.getX(), b.getY(), b.getWidth(), b.getHeight());

      if (collision !== NO_COLLISION) {
        brick_sound.play();
        level[i] = null;
        counter += 1;
        console.log(counter);
        return collision;
      }
    }
  }

  return NO_COLLISION;
}

/**
 * Returns false if any brick is still unbroken, true if every brick is broken.
 */
function areAllBricksBroken() {
  const level = levels[currentLevel];

  for (let i = 0; i < level.length; i++) {
    if (level[i] !== null) {
      return false;
    }
  }
  return true;
}

function gameOver(winStatus) {
  isGameOver = true;

  if (winStatus === true) {
    didWin = true;
    winning_sound.play();
  } else {
    didWin = false;
    losing_sound.amp(0.5);
    losing_sound.play();
  }
}

/**
 * Restarts the game by resetting all of the variables.
 */
function restartGame() {
  if (didWin || isGameOver) {
    hasGameStarted = false;
    isGameOver = false;
    didWin = false;
    // resets ball position
    ball = new Ball(width / 2, height - PADDLE_HEIGHT - BALL_RADIUS);
    // resets paddle position
    paddleX = width / 2 - Math.floor(PADDLE_WIDTH / 2);
    paddleY = height - PADDLE_HEIGHT;

    PADDLE_WIDTH = 100;
    // clears the levels
    levels = [];
    // resets variables that place the bricks
    x = 0;
    x1 = 0;
    x2 = 0;
    x3 = 0;
    x4 = 0;
    x5 = 0;
    // resets counter variable
    counter = 0;
  }
  setupLevels();
}

/**
 * Math that checks whether the ball is touching a rectangle, and from which side.
 */
function isBallCollidingWithRect(ball, rx, ry, w, h) {
  const cx = ball.getX();
  const cy = ball.getY();

  const minX = max(rx, min(cx, rx + w));
  const minY = max(ry, min(cy, ry + h));

  noStroke();
  line(cx, cy, minX, minY);

  if (dist(cx, cy, minX, minY) <= ball.getRadius()) {
    if (cx > rx && cx < rx + w) {
      return HOR_COLLISION;
    }
    if (cy > ry && cy < ry + h) {
      return VER_COLLISION;
    }
    return COR_COLLISION;
  }
  return NO_COLLISION;
}

class Ball {
  constructor(ix, iy) {
    this.x = ix;
    this.y = iy;
    this.speedX = 0;
    this.speedY = 0;
    this.radius = BALL_DIAMETER / 2;
  }

  getX() { return this.x; }
  getY() { return this.y; }
  getRadius() { return this.radius; }
  setX(ix) { this.x = ix; }
  setY(iy) { this.y = iy; }
  reverseSpeedX() { this.speedX = -this.speedX; }
  reverseSpeedY() { this.speedY = -this.speedY; }
  setSpeedX(isx) { this.speedX = isx; }
  setSpeedY(isy) { this.speedY = isy; }

  SpeedHax() {
    this.speedX = this.speedX * 1.1;
    this.speedY = this.speedY * 1.1;
  }

  drawBall() {
    this.x += this.speedX;
    this.y += this.speedY;

    fill(255);
    noStroke();
    ellipse(this.x, this.y, BALL_DIAMETER, BALL_DIAMETER);
  }
}

class Brick {
  constructor(initX, initY, initColor) {
    this.x = initX;
    this.y = initY;
    this.w = BRICK_WIDTH;
    this.h = BRICK_HEIGHT;
    this.c = initColor;
  }

  getX() { return this.x; }
  getY() { return this.y; }
  getWidth() { return this.w; }
  getHeight() { return this.h; }

  drawBrick() {
    fill(this.c);
    stroke(255);
    strokeWeight(1.25);
    rect(this.x, this.y, this.w, this.h);
  }
}
