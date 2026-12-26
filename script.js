// 뽁뽁이 터뜨리기 - 동작
const board = document.querySelector("#board");
const countEl = document.querySelector("#count");
const resetBtn = document.querySelector("#reset");


const TOTALS = [12, 24, 36, 48, 48];
let popped = 0;
let stage = 1;
let startTime = null; // 첫 뽁뽁이 누른 시각
let timerId = null; // 1 고양이, 2 강아지, 3 토끼, 4 곰, 5 판다

// 팡 소리: 파일 없이 Web Audio로 만든다
let audioCtx = null;
function popSound() {
  audioCtx ??= new AudioContext();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  // 음이 빠르게 떨어지면 "팡"처럼 들린다
  osc.frequency.setValueAtTime(600 + Math.random() * 300, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.08);
  gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.09);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
}

function bestKey() { return `bbobbogi-best-${stage}`; }
function updateCount() {
  const best = localStorage.getItem(bestKey());
  const bestText = best ? ` · 최고기록 ${best}초` : "";
  if (popped === TOTALS[stage - 1]) {
    const sec = ((Date.now() - startTime) / 1000).toFixed(1);
    const isRecord = !best || Number(sec) < Number(best);
    if (isRecord) localStorage.setItem(bestKey(), sec);
    countEl.textContent = `${stage}단계 완료! ${sec}초${isRecord ? " · 최고기록 갱신!" : bestText}`;
  } else {
    const sec = startTime ? ((Date.now() - startTime) / 1000).toFixed(1) : "0.0";
    countEl.textContent = `${stage}단계 · ${popped}개 · ${sec}초${bestText}`;
  }
}

function makeBoard() {
  board.innerHTML = "";
  popped = 0;
  startTime = null;
  clearInterval(timerId);
  updateCount();
  for (let i = 0; i < TOTALS[stage - 1]; i++) {
    const bubble = document.createElement("button");
    bubble.className = stage > 1 ? `bubble stage${stage}` : "bubble";
    bubble.type = "button";
    bubble.setAttribute("aria-label", "뽁뽁이");
    bubble.textContent = ["🐱", "🐶", "🐰", "🐻", "🐼"][stage - 1];
    bubble.addEventListener("pointerdown", () => {
      if (bubble.classList.contains("popped")) return;
      bubble.classList.add("popped");
      if (!startTime) { startTime = Date.now(); timerId = setInterval(updateCount, 100); }
      popped++;
      if (popped === TOTALS[stage - 1]) clearInterval(timerId);
      popSound();
      if (navigator.vibrate) navigator.vibrate(10);
      updateCount();
    });
    board.appendChild(bubble);
  }
}

resetBtn.addEventListener("click", () => { if (popped === TOTALS[stage - 1]) stage = stage % 5 + 1; makeBoard(); });
makeBoard();
