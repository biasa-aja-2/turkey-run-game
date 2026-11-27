// Every pixel the game shows: the autumn farm, the barn, the kitchen, the
// turkey, the farmer, the obstacles and every screen. Nothing here decides
// game rules; it only draws the state world.js hands it.
import { GROUND_Y, TURKEY, VIEW, ZONES } from './config.js';

const SCREEN_TITLE = 'title';
const SCREEN_PLAY = 'play';
const SCREEN_PAUSE = 'pause';
const SCREEN_OVER = 'over';
const SCREEN_ESCAPED = 'escaped';

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, zone, distance) {
  const z = ZONES[zone];
  if (zone === 2) {
    // The kitchen: a warm plaster wall, a window onto the autumn yard, a
    // shelf of plates and hanging pots. The floorboards come from drawGround.
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, '#c08a52');
    g.addColorStop(1, '#96683a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
    // Window onto the yard, with the farm outside.
    ctx.fillStyle = '#5a3a1a';
    roundRect(ctx, 560, 96, 280, 210, 10);
    ctx.fill();
    const wg = ctx.createLinearGradient(0, 108, 0, 294);
    wg.addColorStop(0, '#ffd9a0');
    wg.addColorStop(1, '#ff9e5e');
    ctx.fillStyle = wg;
    ctx.fillRect(572, 108, 256, 186);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(780, 140, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8642e';
    ctx.beginPath();
    ctx.moveTo(572, 294);
    ctx.quadraticCurveTo(660, 230, 740, 272);
    ctx.quadraticCurveTo(800, 250, 828, 294);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a1f';
    for (let i = 0; i < 3; i += 1) {
      const tx = 610 + i * 70;
      ctx.beginPath();
      ctx.moveTo(tx, 262);
      ctx.lineTo(tx - 14, 294);
      ctx.lineTo(tx + 14, 294);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(694, 108, 12, 186);
    ctx.fillRect(572, 192, 256, 12);
    // Shelf with plates on the left wall.
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(60, 150, 220, 12);
    ctx.fillStyle = '#f5e6c8';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(96 + i * 48, 138, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 ? '#c94f3d' : '#3f7a2b';
      ctx.beginPath();
      ctx.arc(96 + i * 48, 138, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5e6c8';
    }
    // Two hanging pots on the right wall.
    ctx.fillStyle = '#4a2c14';
    for (const px of [872, 916]) {
      ctx.fillRect(px, 96, 3, 30);
      ctx.beginPath();
      ctx.arc(px + 1, 142, 18, 0, Math.PI);
      ctx.fill();
    }
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, z.sky[0]);
  g.addColorStop(0.7, z.sky[1]);
  g.addColorStop(1, '#e8b06a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(820, 84, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(820, 84, 62, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 260 + 80 - distance * 6) % (VIEW.width + 320) + VIEW.width + 320) % (VIEW.width + 320) - 160;
    const cy = 46 + hash(i) * 90;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36, cy + 7, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant hills and trees, slower than the road.
  const off = distance * 22;
  ctx.fillStyle = zone === 2 ? '#5a3a22' : '#a8642e';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, 400 - Math.sin((x + off) * 0.008) * 26 - hash(Math.floor((x + off) / 40)) * 14);
  }
  ctx.lineTo(VIEW.width, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 14; i += 1) {
    const tx = ((i * 173 - off * 0.6) % (VIEW.width + 120) + VIEW.width + 120) % (VIEW.width + 120) - 60;
    const th = 46 + hash(i * 3) * 30;
    ctx.fillStyle = zone === 2 ? '#3f2a18' : '#7a4a1f';
    ctx.beginPath();
    ctx.moveTo(tx, 428 - th);
    ctx.lineTo(tx - 16, 428);
    ctx.lineTo(tx + 16, 428);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a16';
    ctx.fillRect(tx - 2, 424, 4, 8);
  }
  if (zone === 1) {
    // The big red barn on the horizon.
    ctx.fillStyle = '#8e2f23';
    ctx.fillRect(640, 300, 180, 130);
    ctx.fillStyle = '#6e2118';
    ctx.beginPath();
    ctx.moveTo(630, 302);
    ctx.lineTo(730, 250);
    ctx.lineTo(830, 302);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(700, 350, 60, 80);
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(700, 350);
    ctx.lineTo(760, 430);
    ctx.moveTo(760, 350);
    ctx.lineTo(700, 430);
    ctx.stroke();
  }
}

function drawGround(ctx, zone, distance) {
  const z = ZONES[zone];
  ctx.fillStyle = z.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  const off = distance * 50;
  if (zone === 2) {
    // Kitchen floorboards.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i += 1) {
      const x = ((i * 97 - off) % (VIEW.width + 97) + VIEW.width + 97) % (VIEW.width + 97) - 48;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 8);
      ctx.lineTo(x, VIEW.height);
      ctx.stroke();
    }
    return;
  }
  // Grass tufts and fallen leaves scrolling past.
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 83 - off) % (VIEW.width + 80) + VIEW.width + 80) % (VIEW.width + 80) - 40;
    const h = 8 + hash(i) * 10;
    ctx.strokeStyle = zone === 1 ? '#c98f3d' : '#5f8f3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 22 + hash(i * 7) * 34);
    ctx.lineTo(x - 3, GROUND_Y + 22 + hash(i * 7) * 34 - h);
    ctx.moveTo(x + 3, GROUND_Y + 22 + hash(i * 7) * 34);
    ctx.lineTo(x + 6, GROUND_Y + 22 + hash(i * 7) * 34 - h * 0.8);
    ctx.stroke();
    ctx.fillStyle = ['#d97b2b', '#e8a33d', '#b85c28'][i % 3];
    ctx.beginPath();
    ctx.ellipse(x + 20, GROUND_Y + 30 + hash(i * 11) * 26, 7, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTurkey(ctx, p, time, speed, running) {
  if (p.hidden) return;
  const x = p.x;
  const feet = p.y;
  const sliding = p.sliding;
  const blink = time < p.invincibleUntil && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  const h = sliding ? TURKEY.slideHeight : TURKEY.height;
  const bodyY = feet - h / 2;
  // Tail feathers, fanned.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x + 8, bodyY + 6);
    ctx.rotate(i * 0.38 - 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a4b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x + 8, bodyY + 6);
    ctx.rotate(i * 0.38 - 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -22, 5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(x + 26, bodyY, 30, sliding ? 16 : 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping when airborne.
  const flap = p.onGround ? 0 : Math.sin(time * 22) * 0.5;
  ctx.fillStyle = '#6e4520';
  ctx.save();
  ctx.translate(x + 22, bodyY - 2);
  ctx.rotate(-0.4 + flap);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck and head.
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 48, bodyY - 8);
  ctx.quadraticCurveTo(x + 56, bodyY - 26, x + 52, bodyY - 34);
  ctx.stroke();
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.arc(x + 52, bodyY - 36, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle and eye.
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(x + 60, bodyY - 38);
  ctx.lineTo(x + 72, bodyY - 34);
  ctx.lineTo(x + 60, bodyY - 31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.ellipse(x + 55, bodyY - 26, 3.5, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(x + 55, bodyY - 38, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Legs: a run cycle on the ground, tucked in the air, stretched in a slide.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  if (sliding) {
    ctx.beginPath();
    ctx.moveTo(x + 18, bodyY + 12);
    ctx.lineTo(x + 34, feet);
    ctx.moveTo(x + 30, bodyY + 12);
    ctx.lineTo(x + 46, feet);
    ctx.stroke();
  } else if (!p.onGround) {
    ctx.beginPath();
    ctx.moveTo(x + 18, bodyY + 14);
    ctx.lineTo(x + 14, feet - 6);
    ctx.moveTo(x + 30, bodyY + 14);
    ctx.lineTo(x + 34, feet - 8);
    ctx.stroke();
  } else if (running) {
    const phase = time * (10 + speed / 60);
    const a = Math.sin(phase) * 10;
    const b = Math.sin(phase + Math.PI) * 10;
    ctx.beginPath();
    ctx.moveTo(x + 18, bodyY + 16);
    ctx.lineTo(x + 14 + a, feet);
    ctx.moveTo(x + 30, bodyY + 16);
    ctx.lineTo(x + 26 + b, feet);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFarmer(ctx, farmer, turkeyX, time, hidden) {
  const gap = farmer.gap;
  // Never let him slide fully off the left edge: the chase must stay visible.
  const x = Math.max(4, turkeyX - gap - 46);
  if (x < -70) return;
  const feet = GROUND_Y;
  const searching = time < farmer.searchingUntil;
  const throwing = time < farmer.throwingUntil;
  const bob = Math.abs(Math.sin(time * 11)) * 4;
  ctx.save();
  ctx.translate(x, feet - bob);
  // Legs.
  ctx.strokeStyle = '#3b4a6b';
  ctx.lineWidth = 7;
  const phase = time * 11;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-10 + Math.sin(phase) * 9, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(12 + Math.sin(phase + Math.PI) * 9, 0);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#c94f3d';
  ctx.fillRect(-18, -72, 40, 26);
  ctx.fillStyle = '#3b4a6b';
  ctx.fillRect(-16, -52, 36, 20);
  ctx.fillStyle = '#e8c33d';
  ctx.fillRect(-16, -52, 36, 4);
  // Arm + pitchfork, raised when he throws.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(16, -66);
  ctx.lineTo(throwing ? 34 : 26, throwing ? -92 : -58);
  ctx.stroke();
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, -96);
  ctx.lineTo(22, -52);
  ctx.moveTo(30, -96);
  ctx.lineTo(26, -104);
  ctx.moveTo(30, -96);
  ctx.lineTo(34, -104);
  ctx.moveTo(30, -96);
  ctx.lineTo(30, -106);
  ctx.stroke();
  // Head, hat, angry brows.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(4, -84, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a2b';
  ctx.beginPath();
  ctx.ellipse(4, -94, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -108, 24, 14);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(9, -87, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(9, -87, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -92);
  ctx.lineTo(13, -90);
  ctx.stroke();
  // Beard.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(6, -74, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (searching) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('?', 24, -112);
  }
  if (hidden) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('WHERE\'D HE GO?!', -30, -122);
  }
  ctx.restore();
}

function drawObstacle(ctx, ob, time) {
  const x = ob.x;
  const top = GROUND_Y - ob.h;
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x + 4, top, 7, ob.h);
    ctx.fillRect(x + 35, top, 7, ob.h);
    ctx.fillStyle = '#9c6b32';
    ctx.fillRect(x, top + 10, ob.w, 8);
    ctx.fillRect(x, top + 32, ob.w, 8);
  } else if (ob.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + ob.w / 2, GROUND_Y - 26, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57f22';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + ob.w / 2 + i * 10, GROUND_Y - 48);
      ctx.quadraticCurveTo(x + ob.w / 2 + i * 12, GROUND_Y - 26, x + ob.w / 2 + i * 10, GROUND_Y - 6);
      ctx.stroke();
    }
  } else if (ob.kind === 'mud') {
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath();
    ctx.ellipse(x + ob.w / 2, GROUND_Y - 4, ob.w / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.ellipse(x + ob.w / 2 - 18, GROUND_Y - 6, 12, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(x + ob.w / 2 + 20, GROUND_Y - 5, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (ob.kind === 'oven') {
    ctx.fillStyle = '#3d3d3d';
    roundRect(ctx, x, top, ob.w, ob.h, 8);
    ctx.fill();
    ctx.fillStyle = '#1e1e1e';
    roundRect(ctx, x + 10, top + 34, ob.w - 20, 34, 5);
    ctx.fill();
    const flick = 0.7 + Math.sin(time * 9 + x) * 0.3;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flick)}, 30, ${0.85 * flick})`;
    ctx.beginPath();
    ctx.moveTo(x + 18, top + 62);
    ctx.quadraticCurveTo(x + 26, top + 40, x + 32, top + 58);
    ctx.quadraticCurveTo(x + 40, top + 42, x + 48, top + 60);
    ctx.quadraticCurveTo(x + 56, top + 44, x + 64, top + 62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9c9c9';
    ctx.fillRect(x + 14, top + 74, ob.w - 28, 5);
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(x + ob.w / 2 - 4, top - 22, 8, 24);
  } else if (ob.kind === 'pumpkin') {
    const rot = time * 6 + x * 0.01;
    ctx.save();
    ctx.translate(x + ob.w / 2, GROUND_Y - ob.h / 2);
    ctx.rotate(rot * 0.15);
    ctx.fillStyle = '#e07b28';
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c14';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 9, 0, 9, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#3f7a2b';
    ctx.fillRect(-3, -32, 6, 10);
    ctx.restore();
  }
}

function drawPickup(ctx, pk, time) {
  const bob = Math.sin(time * 5 + pk.x * 0.05) * 4;
  const y = pk.y + bob;
  if (pk.kind === 'corn') {
    // A cob of corn, upright: yellow kernels, green husk at the base.
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(pk.x, y, 11, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a400';
    for (let r = -1; r <= 1; r += 1) {
      for (let c = -1; c <= 1; c += 1) {
        ctx.beginPath();
        ctx.arc(pk.x + c * 5, y + r * 8, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#5f8f3a';
    ctx.beginPath();
    ctx.moveTo(pk.x - 8, y + 10);
    ctx.lineTo(pk.x - 16, y + 26);
    ctx.lineTo(pk.x - 2, y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(pk.x + 8, y + 10);
    ctx.lineTo(pk.x + 16, y + 26);
    ctx.lineTo(pk.x + 2, y + 20);
    ctx.closePath();
    ctx.fill();
  } else if (pk.kind === 'pie') {
    ctx.fillStyle = '#d97b2b';
    ctx.beginPath();
    ctx.moveTo(pk.x - 14, y + 8);
    ctx.lineTo(pk.x + 14, y + 8);
    ctx.lineTo(pk.x, y - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(pk.x - 14, y + 6, 28, 5);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(pk.x, y - 14, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.save();
    ctx.translate(pk.x, y);
    ctx.rotate(Math.sin(time * 3) * 0.3);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 16, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a400';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(4, 12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawKnife(ctx, k, time) {
  if (k.state === 'warn') {
    ctx.fillStyle = 'rgba(217, 60, 40, 0.9)';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x + 7, 60);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(217, 60, 40, 0.7)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(k.x + 7, 70);
    ctx.lineTo(k.x + 7, GROUND_Y - 10);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.save();
    ctx.translate(k.x + 7, k.y + KNIFE_HEIGHT / 2);
    ctx.rotate(k.state === 'stuck' ? Math.sin(time * 2) * 0.05 : 0.12);
    ctx.fillStyle = '#d7d7d7';
    ctx.beginPath();
    ctx.moveTo(-6, -20);
    ctx.lineTo(6, -20);
    ctx.lineTo(6, 8);
    ctx.lineTo(0, 20);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3d2b1a';
    ctx.fillRect(-5, -28, 10, 10);
    ctx.restore();
  }
}
const KNIFE_HEIGHT = 46;

function drawFloaters(ctx, floaters) {
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.min(1, f.ttl / 0.4);
    ctx.fillStyle = '#fff';
    ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left';
}

function heart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#e84a4a' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.bezierCurveTo(x - 10, y - 4, x - 4, y - 12, x, y - 5);
  ctx.bezierCurveTo(x + 4, y - 12, x + 10, y - 4, x, y + 6);
  ctx.fill();
}

function drawHUD(ctx, s, muted) {
  // A soft shadow keeps the white HUD text readable against the bright sky.
  ctx.save();
  ctx.shadowColor = 'rgba(40, 22, 8, 0.8)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = 'rgba(40, 22, 8, 0.55)';
  roundRect(ctx, 12, 10, 400, 74, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(s.score)}`, 24, 40);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(`${Math.floor(s.distance)}m / 1500m  ·  ${ZONES[s.zone].name}`, 24, 64);
  // Progress bar to the forest gate, with the turkey's dot on it.
  const bx = 430;
  const bw = VIEW.width - 430 - 24;
  ctx.fillStyle = 'rgba(40, 22, 8, 0.55)';
  roundRect(ctx, bx, 14, bw, 26, 10);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  roundRect(ctx, bx + 3, 17, Math.max(6, (bw - 6) * Math.min(1, s.distance / 1500)), 20, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FOREST GATE', bx + bw - 8, 32);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.arc(bx + 8 + (bw - 16) * Math.min(1, s.distance / 1500), 27, 7, 0, Math.PI * 2);
  ctx.fill();
  // Second row: hearts, dash meter, and how close the farmer is (50px = 1m).
  for (let i = 0; i < 3; i += 1) heart(ctx, 440 + i * 30, 60, i < s.hearts);
  ctx.fillStyle = 'rgba(40, 22, 8, 0.55)';
  roundRect(ctx, 540, 56, 120, 12, 6);
  ctx.fill();
  ctx.fillStyle = s.dash > 25 ? '#4fc3e8' : '#e84a4a';
  roundRect(ctx, 542, 58, Math.max(0, 116 * s.dash / 100), 8, 4);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('DASH', 668, 66);
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`FARMER ${Math.max(0, Math.round(s.farmer.gap / 50))}m BEHIND`, VIEW.width - 24, 66);
  ctx.textAlign = 'left';
  if (muted) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', VIEW.width - 24, 92);
    ctx.textAlign = 'left';
  }
  if (s.player.hidden) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN IN THE HAY!', VIEW.width / 2, 120);
    ctx.textAlign = 'left';
  }
  if (s.time < s.player.invincibleUntil) {
    ctx.fillStyle = 'rgba(217, 60, 40, 0.85)';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('OUCH! THE FARMER IS CLOSING IN!', 24, 112);
  }
  ctx.restore();
}

function panel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff8ec';
  roundRect(ctx, 180, 84, 600, 372, 18);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 150);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3d2b1a';
  ctx.font = '19px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, 220, 196 + i * 30);
  });
}

export function drawTitle(ctx, best, muted) {
  const s = { score: 0, distance: 0, zone: 0, hearts: 3, dash: 100, farmer: { gap: 150 }, player: { x: 180, y: GROUND_Y, onGround: true, sliding: false, hidden: false, invincibleUntil: 0 }, time: 0, obstacles: [], pickups: [], knives: [], floaters: [] };
  drawSky(ctx, 0, 0);
  drawGround(ctx, 0, 0);
  drawTurkey(ctx, { ...s.player, y: GROUND_Y }, 0.6, 0, true);
  ctx.fillStyle = 'rgba(30, 16, 6, 0.28)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', VIEW.width / 2, 130);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', VIEW.width / 2, 172);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff8ec';
  ctx.font = '21px sans-serif';
  const lines = [
    'Thanksgiving is coming, and you are the main course.',
    'Outrun the farmer, dodge the oven and the carving knives,',
    'and reach the forest gate 1500m away. Gobble gobble!',
    '',
    'SPACE / CLICK — jump (twice for a double jump)    ↓ — slide',
    'SHIFT — dash & smash        Slide into a hay bale to HIDE',
    'P — pause      M — mute      R — restart',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, 150, 224 + i * 30);
  });
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press SPACE or CLICK to start', VIEW.width / 2, 452);
  if (best > 0) {
    ctx.fillStyle = '#fff8ec';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Best score: ${best}`, VIEW.width / 2, 486);
  }
  ctx.textAlign = 'left';
  if (muted) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('MUTED (M)', 830, 30);
  }
}

export function drawWorld(ctx, s, muted) {
  drawSky(ctx, s.zone, s.distance);
  drawGround(ctx, s.zone, s.distance);
  for (const ob of s.obstacles) drawObstacle(ctx, ob, s.time);
  for (const pk of s.pickups) drawPickup(ctx, pk, s.time);
  for (const k of s.knives) drawKnife(ctx, k, s.time);
  drawFarmer(ctx, s.farmer, s.player.x, s.time, s.player.hidden);
  drawTurkey(ctx, s.player, s.time, s.speed, true);
  drawFloaters(ctx, s.floaters);
  drawHUD(ctx, s, muted);
}

export function drawPause(ctx) {
  panel(ctx, 'PAUSED', ['Take a breath. The farmer waits for no turkey.', '', 'P or CLICK — keep running', 'R — restart from the farmyard'], '#3d7ec9');
}

export function drawOver(ctx, s, best) {
  panel(ctx, 'CAUGHT!', [
    'The farmer got you. Thanksgiving dinner it is...',
    '',
    `Score: ${Math.floor(s.score)}   ·   Distance: ${Math.floor(s.distance)}m`,
    `Best score: ${best}`,
    '',
    'R or CLICK — run again',
  ], '#c9402e');
}

export function drawEscaped(ctx, s, best) {
  panel(ctx, 'ESCAPED!', [
    'You made it to the forest! No Thanksgiving dinner this year.',
    'The farmer is still looking in the haystacks.',
    '',
    `Score: ${Math.floor(s.score)}   ·   Distance: ${Math.floor(s.distance)}m`,
    `Best score: ${best}`,
    '',
    'R or CLICK — run again',
  ], '#3f8f3a');
}

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER, SCREEN_ESCAPED };
