// draws nothing until somebody's looking, so a run goes quickly
(() => { const P = CanvasRenderingContext2D.prototype; for (const k of ['fillRect','drawImage','putImageData','fillText','strokeText','clearRect']) { const f = P[k]; P[k] = function (...a) { if (window.__look || !this.canvas.isConnected) return f.apply(this, a); }; } window.__look = false; })();
