
/*
MONDRIAN COLOR STUDY
Generative Art / Interactive Sound

p5.js 1.11.3

Color changes automatically.
Click or touch individual blocks.
Each color generates a different electronic tone.
*/

// ================================================
// GLOBAL VARIABLES
// ================================================

let blocks = [];
let palette = [];

let lastChange = 0;
let changeInterval = 1200;

let audioContext = null;
let audioStarted = false;

let previousBlock = -1;


// ================================================
// SETUP
// ================================================

function setup() {

  createCanvas(windowWidth, windowHeight);

  colorMode(RGB);
  noStroke();

  // Mondrian color palette

  palette = [
    color(255, 0, 25),     // RED
    color(255, 220, 0),    // YELLOW
    color(0, 52, 150),     // BLUE
    color(255, 255, 255),  // WHITE
    color(0, 0, 0)         // BLACK
  ];

  // Geometric composition

  blocks = [

    { x: 0.03, y: 0.03, w: 0.27, h: 0.47 },

    { x: 0.03, y: 0.52, w: 0.27, h: 0.26 },

    { x: 0.03, y: 0.80, w: 0.27, h: 0.17 },

    { x: 0.32, y: 0.03, w: 0.65, h: 0.75 },

    { x: 0.32, y: 0.80, w: 0.45, h: 0.17 },

    { x: 0.80, y: 0.80, w: 0.17, h: 0.17 }

  ];

  // Initial colors

  let initial = [1, 3, 2, 0, 3, 3];

  for (let i = 0; i < blocks.length; i++) {

    blocks[i].col = palette[initial[i]];

  }

}


// ================================================
// DRAW
// ================================================

function draw() {

  // Pure black background

  background(0);

  // Automatic color change

  if (millis() - lastChange > changeInterval) {

    changeRandomBlock();

    lastChange = millis();

  }

  // Responsive square composition

  let s = min(width, height);

  let offsetX = (width - s) / 2;
  let offsetY = (height - s) / 2;

  // Draw color blocks

  noStroke();

  for (let b of blocks) {

    fill(b.col);

    rect(

      offsetX + b.x * s,

      offsetY + b.y * s,

      b.w * s,

      b.h * s

    );

  }

  // Draw black structural lines

  stroke(0);

  strokeWeight(s * 0.025);

  noFill();

  // Outer frame

  rect(

    offsetX + 0.015 * s,

    offsetY + 0.015 * s,

    0.97 * s,

    0.97 * s

  );

  // Main vertical division

  line(

    offsetX + 0.31 * s,

    offsetY + 0.015 * s,

    offsetX + 0.31 * s,

    offsetY + 0.985 * s

  );

  // Left horizontal division

  line(

    offsetX + 0.015 * s,

    offsetY + 0.51 * s,

    offsetX + 0.31 * s,

    offsetY + 0.51 * s

  );

  // Bottom horizontal division

  line(

    offsetX + 0.015 * s,

    offsetY + 0.79 * s,

    offsetX + 0.985 * s,

    offsetY + 0.79 * s

  );

  // Bottom-right vertical division

  line(

    offsetX + 0.79 * s,

    offsetY + 0.79 * s,

    offsetX + 0.79 * s,

    offsetY + 0.985 * s

  );

  noStroke();

}


// ================================================
// RANDOM COLOR GENERATOR
// ================================================

function changeRandomBlock() {

  let i;

  do {

    i = floor(random(blocks.length));

  } while (i === previousBlock);

  previousBlock = i;

  changeBlockColor(i);

}


function changeBlockColor(i) {

  let b = blocks[i];

  let newColor;

  do {

    newColor = random(palette);

  } while (colorsEqual(newColor, b.col));

  b.col = newColor;

  // Play sound when color changes

  playTone(b.col);

}


function colorsEqual(a, b) {

  return (

    red(a) === red(b) &&

    green(a) === green(b) &&

    blue(a) === blue(b)

  );

}


// ================================================
// AUDIO ENGINE
// ================================================

function startAudio() {

  if (!audioStarted) {

    audioContext = new (

      window.AudioContext ||

      window.webkitAudioContext

    )();

    audioStarted = true;

  }

  if (audioContext.state === "suspended") {

    audioContext.resume();

  }

}


// ================================================
// COLOR TO FREQUENCY
// ================================================

function getFrequency(col) {

  // RED

  if (

    red(col) > 200 &&

    green(col) < 100

  ) {

    return 660;

  }

  // YELLOW

  if (

    red(col) > 200 &&

    green(col) > 150 &&

    blue(col) < 100

  ) {

    return 880;

  }

  // BLUE

  if (blue(col) > 100) {

    return 330;

  }

  // WHITE

  if (

    red(col) > 200 &&

    green(col) > 200 &&

    blue(col) > 200

  ) {

    return 550;

  }

  // BLACK

  return 220;

}


// ================================================
// SYNTHESIZER
// ================================================

function playTone(col) {

  if (!audioStarted) return;

  if (audioContext.state === "suspended") {

    audioContext.resume();

  }

  let oscillator = audioContext.createOscillator();

  let gain = audioContext.createGain();

  let frequency = getFrequency(col);

  oscillator.type = "sine";

  oscillator.frequency.setValueAtTime(

    frequency,

    audioContext.currentTime

  );

  // Soft attack

  gain.gain.setValueAtTime(

    0.0001,

    audioContext.currentTime

  );

  gain.gain.exponentialRampToValueAtTime(

    0.12,

    audioContext.currentTime + 0.01

  );

  // Short release

  gain.gain.exponentialRampToValueAtTime(

    0.0001,

    audioContext.currentTime + 0.18

  );

  oscillator.connect(gain);

  gain.connect(audioContext.destination);

  oscillator.start();

  oscillator.stop(audioContext.currentTime + 0.2);

}


// ================================================
// MOUSE INTERACTION
// ================================================

function mousePressed() {

  startAudio();

  let s = min(width, height);

  let offsetX = (width - s) / 2;
  let offsetY = (height - s) / 2;

  let x = (mouseX - offsetX) / s;
  let y = (mouseY - offsetY) / s;

  for (let i = 0; i < blocks.length; i++) {

    let b = blocks[i];

    if (

      x >= b.x &&

      x <= b.x + b.w &&

      y >= b.y &&

      y <= b.y + b.h

    ) {

      changeBlockColor(i);

      return false;

    }

  }

}


// ================================================
// TOUCH INTERACTION
// ================================================

function touchStarted() {

  startAudio();

  // Prevent duplicate touch and mouse events

  let s = min(width, height);

  let offsetX = (width - s) / 2;
  let offsetY = (height - s) / 2;

  let x = (touches.length > 0
    ? touches[0].x
    : mouseX);

  let y = (touches.length > 0
    ? touches[0].y
    : mouseY);

  let nx = (x - offsetX) / s;
  let ny = (y - offsetY) / s;

  for (let i = 0; i < blocks.length; i++) {

    let b = blocks[i];

    if (

      nx >= b.x &&

      nx <= b.x + b.w &&

      ny >= b.y &&

      ny <= b.y + b.h

    ) {

      changeBlockColor(i);

      break;

    }

  }

  return false;

}


// ================================================
// RESPONSIVE WINDOW
// ================================================

function windowResized() {

  resizeCanvas(windowWidth, windowHeight);

}
