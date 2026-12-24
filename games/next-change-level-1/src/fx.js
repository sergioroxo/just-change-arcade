// fx.js — low-power visuals (pixelation + saturation drop)

let LOW_MOTION = false;
export function setLowMotion(v){ LOW_MOTION = !!v; }

const off = document.createElement('canvas');
const octx = off.getContext('2d', { alpha:false });

export function drawFrame(ctx, score) {
  const { width:w, height:h } = ctx.canvas;

  // Background gradient shifts with score
  const sat = scoreToSaturation(score);
  const g = ctx.createLinearGradient(0,0,w,h);
  g.addColorStop(0, `hsl(300 100% ${Math.round(60*sat)}%)`);
  g.addColorStop(1, `hsl(190 100% ${Math.round(40*sat)}%)`);
  ctx.fillStyle = g;
  ctx.fillRect(0,0,w,h);

  // Pixelation layer
  const px = scoreToPixelSize(score);
  const rw = Math.max(1, Math.floor(w / px));
  const rh = Math.max(1, Math.floor(h / px));
  off.width = rw; off.height = rh;

  // Copy gradient into offscreen, then scale up for pixel effect
  octx.drawImage(ctx.canvas, 0, 0, rw, rh);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, rw, rh, 0, 0, w, h);

  // Simple glitch slices (scaled with score)
  if (!LOW_MOTION) glitchSlices(ctx, score);
}

function scoreToPixelSize(s) {
  if (s < 20) return 1;
  if (s < 40) return 2;
  if (s < 60) return 3;
  if (s < 80) return 4;
  return 6 + Math.floor((s-80)/10);
}
function scoreToSaturation(s) {
  if (s < 20) return 1.0;
  if (s < 40) return 0.8;
  if (s < 60) return 0.6;
  if (s < 80) return 0.4;
  return 0.2;
}

function glitchSlices(ctx, score) {
  const {width:w,height:h} = ctx.canvas;
  const amount = Math.min(1, score/100);
  const bands = Math.max(2, Math.floor(8 * amount));
  for (let i=0;i<bands;i++){
    const y = Math.random()*h;
    const sliceH = 1 + Math.random()*6;
    const xShift = (Math.random()-0.5) * 24 * amount;
    const img = ctx.getImageData(0, y, w, sliceH);
    ctx.putImageData(img, xShift, y);
  }
}
