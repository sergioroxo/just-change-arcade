/* ============================================================================
 * TapTapChange — NPC pixel portrait + dialogue manager
 * ----------------------------------------------------------------------------
 * Draws an animated pixel-grid counselor/preacher/judge in the upper-right.
 *  - mouth opens while speaking
 *  - eyes glow in the lane/theme colour when the bar is high
 *  - glitches / corrupts on resistance songs as the liberation bar fills
 * Dialogue pools: warmLines (low bar), commandLines (high bar / after
 * mandatory), missLines (after a miss). Scripted events fire at timestamps.
 * ==========================================================================*/
(function (global) {
  const TTC = (global.TTC = global.TTC || {});

  // 12 x 12 pixel face. 0 empty, 1 skin/robe, 2 brow/hair, 3 mouth, 4 eye.
  // Kept generic so one sprite serves every counselor archetype, recoloured.
  const FACE = [
    '000022220000',
    '000222222000',
    '002211112200',
    '022111111220',
    '022144144220',
    '022111111220',
    '022111111220',
    '022113311220',
    '002211112200',
    '000211112000',
    '000111111000',
    '001110011100',
  ].map((r) => r.split('').map(Number));

  class NPC {
    constructor(cfg) {
      this.name = cfg.name || 'COUNSELOR';
      this.theme = cfg.theme || { accent: '#7cf', skin: '#caa', robe: '#234' };
      this.resistance = cfg.barMode === 'resistance';
      this.warmLines = cfg.warmLines || [];
      this.commandLines = cfg.commandLines || [];
      this.missLines = cfg.missLines || [];
      this.events = (cfg.events || []).slice().sort((a, b) => a.atMs - b.atMs);
      this._eventIdx = 0;

      this.speaking = false;
      this.speakUntil = 0;
      this.line = '';
      this._commandMode = false; // unlocked by high bar or a mandatory hit
      this._nextChatter = 4000;
    }

    unlockCommand() { this._commandMode = true; }

    say(line, ms) {
      if (!line) return;
      this.line = line;
      this.speaking = true;
      this.speakUntil = performance.now() + (ms || 2600);
    }

    onMiss() {
      if (this.missLines.length) {
        this.say(this.missLines[(Math.random() * this.missLines.length) | 0]);
      }
    }

    // Called each frame: drives scripted events + ambient chatter.
    update(songMs, bar) {
      // Fire scripted story-beat events.
      while (this._eventIdx < this.events.length && songMs >= this.events[this._eventIdx].atMs) {
        const ev = this.events[this._eventIdx++];
        if (ev.unlock) this._commandMode = true;
        this.say(ev.line, ev.ms || 3200);
      }
      if (bar > 0.6) this._commandMode = true;

      if (performance.now() > this.speakUntil) this.speaking = false;

      // Ambient chatter between events.
      if (songMs > this._nextChatter && !this.speaking) {
        const hot = bar > 0.55 || this._commandMode;
        const pool = hot && this.commandLines.length ? this.commandLines : this.warmLines;
        if (pool.length) this.say(pool[(Math.random() * pool.length) | 0]);
        this._nextChatter = songMs + 5200 + Math.random() * 3600;
      }
    }

    /** Draw into ctx within box (x,y,w,h). bar 0..1, now = performance.now(). */
    draw(ctx, x, y, w, h, bar, now) {
      const cell = Math.floor(Math.min(w, h) / 12);
      const fw = cell * 12;
      const ox = x + (w - fw) / 2;
      const oy = y + (h - fw) / 2;

      // Glitch intensity: resistance songs corrupt as the bar fills.
      const glitch = this.resistance ? bar : 0;
      const eyeGlow = bar;
      const mouthOpen = this.speaking && Math.floor(now / 110) % 2 === 0;

      const skin = this.theme.skin || '#d8b89a';
      const robe = this.theme.robe || '#1b2233';
      const brow = this.theme.brow || '#0d1018';
      const accent = this.theme.accent || '#7cf';

      for (let r = 0; r < 12; r++) {
        for (let c = 0; c < 12; c++) {
          let v = FACE[r][c];
          if (!v) continue;

          // Mouth (3) opens: when closed render as skin row.
          if (v === 3 && !mouthOpen) v = 1;

          // Resistance glitch: randomly drop / shift / recolour pixels.
          let dx = 0, dy = 0;
          if (glitch > 0.05) {
            const n = Math.sin((r * 13 + c * 7) + now * 0.013 * glitch);
            if (n > 1 - glitch * 0.9) continue;           // dropout
            if (n < -1 + glitch * 0.6) dx = (Math.random() < 0.5 ? -1 : 1) * cell; // tear
          }

          let color;
          if (v === 1) color = skin;
          else if (v === 2) color = brow;
          else if (v === 3) color = '#1a0a0a';
          else if (v === 4) {
            // Eyes glow toward accent as bar rises.
            color = mixHex('#101014', accent, 0.25 + 0.75 * eyeGlow);
          }
          if (glitch > 0.4 && Math.random() < glitch * 0.25) color = accent;

          ctx.fillStyle = color;
          ctx.fillRect(ox + c * cell + dx, oy + r * cell + dy, cell, cell);
        }
      }

      // Eye bloom overlay when bar is high.
      if (eyeGlow > 0.45) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = accent;
        ctx.globalAlpha = (eyeGlow - 0.45) * 0.6;
        ctx.fillRect(ox + 4 * cell, oy + 4 * cell, cell, cell);
        ctx.fillRect(ox + 7 * cell, oy + 4 * cell, cell, cell);
        ctx.restore();
      }

      // Scanline corruption bar on resistance.
      if (glitch > 0.5) {
        ctx.save();
        ctx.globalAlpha = 0.18 * glitch;
        ctx.fillStyle = accent;
        const sy = oy + ((now * 0.2) % fw);
        ctx.fillRect(ox - 4, sy, fw + 8, 2);
        ctx.restore();
      }
    }
  }

  function mixHex(a, b, t) {
    const pa = hexToRgb(a), pb = hexToRgb(b);
    const r = Math.round(pa[0] + (pb[0] - pa[0]) * t);
    const g = Math.round(pa[1] + (pb[1] - pa[1]) * t);
    const bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }
  function hexToRgb(h) {
    const s = h.replace('#', '');
    const n = parseInt(s.length === 3 ? s.split('').map((x) => x + x).join('') : s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  TTC.NPC = NPC;
  TTC.mixHex = mixHex;
})(window);
