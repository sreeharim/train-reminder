const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function drawTrain(ctx, cx, cy, size) {
    const s = size / 100;
    ctx.fillStyle = 'white';

    // Train body
    const bx = cx - 30 * s, by = cy - 35 * s, bw = 60 * s, bh = 55 * s, br = 12 * s;
    ctx.beginPath();
    ctx.moveTo(bx + br, by);
    ctx.lineTo(bx + bw - br, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + br);
    ctx.lineTo(bx + bw, by + bh - br);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - br, by + bh);
    ctx.lineTo(bx + br, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - br);
    ctx.lineTo(bx, by + br);
    ctx.quadraticCurveTo(bx, by, bx + br, by);
    ctx.fill();

    // Windows
    ctx.fillStyle = '#059669';
    ctx.fillRect(cx - 22 * s, cy - 25 * s, 18 * s, 16 * s);
    ctx.fillRect(cx + 4 * s, cy - 25 * s, 18 * s, 16 * s);

    // Headlights
    ctx.beginPath();
    ctx.arc(cx - 14 * s, cy + 5 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 14 * s, cy + 5 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 4 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 15 * s, cy + 20 * s);
    ctx.lineTo(cx - 20 * s, cy + 30 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 15 * s, cy + 20 * s);
    ctx.lineTo(cx + 20 * s, cy + 30 * s);
    ctx.stroke();

    // Rails
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 25 * s, cy + 30 * s);
    ctx.lineTo(cx + 25 * s, cy + 30 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 20 * s, cy + 36 * s);
    ctx.lineTo(cx + 20 * s, cy + 36 * s);
    ctx.stroke();
}

// --- Generate 512x512 Icon ---
const iconCanvas = createCanvas(512, 512);
const iconCtx = iconCanvas.getContext('2d');
iconCtx.fillStyle = '#059669';
iconCtx.fillRect(0, 0, 512, 512);
drawTrain(iconCtx, 256, 240, 180);
fs.writeFileSync(path.join(__dirname, 'play-store-icon-512.png'), iconCanvas.toBuffer('image/png'));
console.log('✅ Created play-store-icon-512.png (512x512)');

// --- Generate 1024x500 Feature Graphic ---
const fgCanvas = createCanvas(1024, 500);
const fgCtx = fgCanvas.getContext('2d');

// Gradient background
const grad = fgCtx.createLinearGradient(0, 0, 1024, 500);
grad.addColorStop(0, '#065F46');
grad.addColorStop(0.5, '#059669');
grad.addColorStop(1, '#34D399');
fgCtx.fillStyle = grad;
fgCtx.fillRect(0, 0, 1024, 500);

// Icon container
const icx = 340, icy = 250;
fgCtx.fillStyle = 'rgba(255,255,255,0.15)';
const r = 24;
const iw = 110, ih = 110;
fgCtx.beginPath();
fgCtx.moveTo(icx - iw / 2 + r, icy - ih / 2);
fgCtx.lineTo(icx + iw / 2 - r, icy - ih / 2);
fgCtx.quadraticCurveTo(icx + iw / 2, icy - ih / 2, icx + iw / 2, icy - ih / 2 + r);
fgCtx.lineTo(icx + iw / 2, icy + ih / 2 - r);
fgCtx.quadraticCurveTo(icx + iw / 2, icy + ih / 2, icx + iw / 2 - r, icy + ih / 2);
fgCtx.lineTo(icx - iw / 2 + r, icy + ih / 2);
fgCtx.quadraticCurveTo(icx - iw / 2, icy + ih / 2, icx - iw / 2, icy + ih / 2 - r);
fgCtx.lineTo(icx - iw / 2, icy - ih / 2 + r);
fgCtx.quadraticCurveTo(icx - iw / 2, icy - ih / 2, icx - iw / 2 + r, icy - ih / 2);
fgCtx.fill();

drawTrain(fgCtx, icx, icy - 5, 70);

// Text
fgCtx.fillStyle = 'white';
fgCtx.font = 'bold 48px sans-serif';
fgCtx.fillText('Train Reminder', 430, 240);
fgCtx.fillStyle = 'rgba(255,255,255,0.85)';
fgCtx.font = '20px sans-serif';
fgCtx.fillText('Never miss an IRCTC booking window', 430, 275);

fs.writeFileSync(path.join(__dirname, 'feature-graphic-1024x500.png'), fgCanvas.toBuffer('image/png'));
console.log('✅ Created feature-graphic-1024x500.png (1024x500)');
