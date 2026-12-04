import type { ItemId } from '@kot/shared';

function roundShape(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
  fill: string, stroke = '#1F2421',
): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

export function drawItemSprite(
  ctx: CanvasRenderingContext2D,
  itemId: ItemId,
  x: number,
  y: number,
  scale = 1,
  rotationRad = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotationRad);
  ctx.scale(scale, scale);

  switch (itemId) {
    case 'pen':
      roundShape(ctx, -16, -3, 28, 6, 3, '#2B5B84');
      ctx.fillStyle = '#F4D35E';
      ctx.fillRect(10, -2, 6, 4);
      break;
    case 'pencil':
      roundShape(ctx, -16, -3, 26, 6, 2, '#F4D35E');
      ctx.fillStyle = '#E5B28A';
      ctx.beginPath();
      ctx.moveTo(10, -3);
      ctx.lineTo(17, 0);
      ctx.lineTo(10, 3);
      ctx.closePath();
      ctx.fill();
      break;
    case 'eraser':
      roundShape(ctx, -12, -7, 24, 14, 3, '#FFFDF7');
      ctx.fillStyle = '#D64545';
      ctx.fillRect(-12, -7, 9, 14);
      break;
    case 'sharpener':
      roundShape(ctx, -10, -8, 20, 16, 4, '#2E8B57');
      ctx.fillStyle = '#D5D8DC';
      ctx.fillRect(-4, -4, 8, 8);
      break;
    case 'ruler':
      roundShape(ctx, -20, -4, 40, 8, 2, '#E8C56B');
      ctx.strokeStyle = '#7C4D25';
      ctx.lineWidth = 1.5;
      for (let i = -14; i <= 14; i += 7) {
        ctx.beginPath();
        ctx.moveTo(i, -4);
        ctx.lineTo(i, 0);
        ctx.stroke();
      }
      break;
    case 'chalk_piece':
      roundShape(ctx, -12, -4, 24, 8, 3, '#FFFDF7', '#525B56');
      break;
    case 'paper_ball':
      ctx.fillStyle = '#FFFDF7';
      ctx.strokeStyle = '#525B56';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -3);
      ctx.lineTo(4, 2);
      ctx.moveTo(-2, 5);
      ctx.lineTo(5, -4);
      ctx.stroke();
      break;
    case 'water_bottle':
      roundShape(ctx, -7, -14, 14, 26, 4, '#A9DDF2');
      roundShape(ctx, -4, -18, 8, 5, 2, '#2B5B84');
      break;
    case 'rock':
      ctx.fillStyle = '#7B848C';
      ctx.strokeStyle = '#1F2421';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, 4);
      ctx.lineTo(-8, -9);
      ctx.lineTo(5, -10);
      ctx.lineTo(12, 2);
      ctx.lineTo(3, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'egg':
      ctx.fillStyle = '#FFF7E0';
      ctx.strokeStyle = '#8B5A2B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'brick_phone':
      roundShape(ctx, -9, -16, 18, 32, 4, '#2B3642');
      ctx.fillStyle = '#8FB996';
      ctx.fillRect(-6, -12, 12, 10);
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(-4, -20, 3, 5);
      break;
    case 'calculator':
      roundShape(ctx, -11, -15, 22, 30, 3, '#3A4A58');
      ctx.fillStyle = '#CFE3D6';
      ctx.fillRect(-8, -12, 16, 7);
      ctx.fillStyle = '#F4D35E';
      ctx.fillRect(-7, 6, 5, 5);
      break;
    case 'geometry_box':
      roundShape(ctx, -16, -10, 32, 20, 4, '#D64545');
      ctx.fillStyle = '#F4D35E';
      ctx.fillRect(-10, -4, 20, 8);
      break;
    case 'brick_chunk':
      roundShape(ctx, -12, -9, 24, 18, 4, '#B94A38');
      break;
    case 'full_brick':
      roundShape(ctx, -17, -10, 34, 20, 3, '#B94A38');
      ctx.fillStyle = 'rgba(31, 36, 33, 0.28)';
      ctx.fillRect(-10, -4, 6, 8);
      ctx.fillRect(4, -4, 6, 8);
      break;
    case 'water_balloon':
      ctx.fillStyle = '#3DA5D9';
      ctx.strokeStyle = '#1F2421';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A9DDF2';
      ctx.beginPath();
      ctx.arc(-4, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'shoe':
      roundShape(ctx, -15, -6, 26, 12, 5, '#5C3A21');
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(-15, 4, 28, 4);
      break;
  }

  ctx.restore();
}
