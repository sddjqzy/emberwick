// Emberwick — characters. Wren, Bram, Miso the cat and the roof pigeon, drawn as flat painted
// shapes with a silhouette that reads at a glance. One job: how each character looks and walks.

import { PALETTE } from './config.js';

/** Wren, the lamp-lighter apprentice: teal coat, red scarf, a little brass lamp in hand. */
export function drawWren(ctx, x, floorY, facing, walking, time) {
  const bob = walking ? Math.sin(time * 0.02) * 2.5 : Math.sin(time * 0.0012) * 1;
  const y = floorY + bob;
  const dir = facing >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  const step = walking ? Math.sin(time * 0.02) * 7 : 0;
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + step, -2);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - step, -2);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.quadraticCurveTo(0, -80, 14, -72);
  ctx.lineTo(18, -30);
  ctx.quadraticCurveTo(0, -24, -18, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#265c57';
  ctx.fillRect(-14, -52, 28, 5);
  // Scarf, fluttering.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(-12, -74, 24, 8);
  const flutter = Math.sin(time * 0.006) * 4;
  ctx.beginPath();
  ctx.moveTo(-10, -70);
  ctx.quadraticCurveTo(-26, -64 + flutter, -34, -56 + flutter);
  ctx.lineTo(-28, -50 + flutter);
  ctx.quadraticCurveTo(-16, -58, -8, -64);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#f0c49a';
  ctx.beginPath();
  ctx.arc(2, -86, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(0, -90, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(14, -78, 12, -84);
  ctx.quadraticCurveTo(6, -96, 0, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(8, -86, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arm holding the little lamp forward.
  ctx.strokeStyle = PALETTE.wrenCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -62);
  ctx.lineTo(24, -52);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(22, -58, 5, 12);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(24, -50, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,130,0.35)';
  ctx.beginPath();
  ctx.arc(24, -50, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Old Bram, retired keeper: round, big hat, white beard, dozing in his chair until spoken to. */
export function drawBram(ctx, x, floorY, awake, glasses, time) {
  const breathe = Math.sin(time * 0.001) * 1.5;
  ctx.save();
  ctx.translate(x, floorY);
  // Shawl and body.
  ctx.fillStyle = '#5a4a6e';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-38, -58, -20, -66);
  ctx.lineTo(20, -66);
  ctx.quadraticCurveTo(38, -58, 34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e5a84';
  ctx.beginPath();
  ctx.ellipse(0, -40 + breathe, 30, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -84, 17, 0, Math.PI * 2);
  ctx.fill();
  // White beard.
  ctx.fillStyle = '#f3ead6';
  ctx.beginPath();
  ctx.moveTo(-14, -78);
  ctx.quadraticCurveTo(0, -52, 14, -78);
  ctx.quadraticCurveTo(8, -62, 0, -62);
  ctx.quadraticCurveTo(-8, -62, -14, -78);
  ctx.closePath();
  ctx.fill();
  // Eyes: closed when dozing, open when awake.
  ctx.fillStyle = '#1c1410';
  if (awake) {
    ctx.beginPath();
    ctx.arc(-6, -88, 2, 0, Math.PI * 2);
    ctx.arc(6, -88, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, -88);
    ctx.quadraticCurveTo(-6, -86, -3, -88);
    ctx.moveTo(3, -88);
    ctx.quadraticCurveTo(6, -86, 9, -88);
    ctx.stroke();
  }
  // Big keeper's hat.
  ctx.fillStyle = PALETTE.bramHat;
  ctx.beginPath();
  ctx.ellipse(0, -98, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, -98);
  ctx.quadraticCurveTo(-14, -122, 0, -122);
  ctx.quadraticCurveTo(14, -122, 16, -98);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-16, -102, 32, 4);
  // Spectacles, once found and returned.
  if (glasses) {
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-6, -88, 6, 0, Math.PI * 2);
    ctx.arc(6, -88, 6, 0, Math.PI * 2);
    ctx.moveTo(0, -88);
    ctx.lineTo(0, -88);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -88);
    ctx.lineTo(-16, -92);
    ctx.moveTo(12, -88);
    ctx.lineTo(16, -92);
    ctx.stroke();
  }
  ctx.restore();
}

/** Miso the cat, asleep on the cushion — tail tip twitches. */
export function drawCat(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c97e2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-30, -8, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-38, -16);
  ctx.lineTo(-35, -26);
  ctx.lineTo(-30, -17);
  ctx.closePath();
  ctx.moveTo(-26, -18);
  ctx.lineTo(-23, -27);
  ctx.lineTo(-19, -17);
  ctx.closePath();
  ctx.fill();
  const twitch = Math.sin(time * 0.004) * 4;
  ctx.strokeStyle = '#c97e2e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, 0);
  ctx.quadraticCurveTo(44, -6, 42, -16 + twitch);
  ctx.stroke();
  ctx.fillStyle = '#f3e3c2';
  ctx.beginPath();
  ctx.ellipse(6, 4, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.quadraticCurveTo(-31, -6, -28, -8);
  ctx.stroke();
  ctx.restore();
}

/** The roof pigeon, puffed up against the cold, occasionally pecking. */
export function drawPigeon(ctx, x, y, time) {
  const peck = Math.max(0, Math.sin(time * 0.0016)) ** 8;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7a8290';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a6270';
  ctx.beginPath();
  ctx.ellipse(-6, 2, 12, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(16, -12);
  ctx.rotate(peck * 0.9);
  ctx.fillStyle = '#8a92a0';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(8, -1);
  ctx.lineTo(15, 1);
  ctx.lineTo(8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(3, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c73e3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 12);
  ctx.lineTo(-2, 18);
  ctx.moveTo(6, 12);
  ctx.lineTo(6, 18);
  ctx.stroke();
  ctx.restore();
}
