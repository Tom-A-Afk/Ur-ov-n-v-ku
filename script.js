/* ...existing code... */
const $ = sel => document.querySelector(sel);
const dobEl = $('#dob');
const startBtn = $('#start');
const pauseBtn = $('#pause');
const resetBtn = $('#reset');
const totalMsEl = $('#total-ms');
const yearsFlipContainer = document.getElementById('years-flip');
// const daysFlipContainer = document.getElementById('days-flip');
const timeFlipContainer = document.getElementById('time-flip');
const nextFlipContainer = document.getElementById('next-flip');
const deathFlipContainer = document.getElementById('death-flip');
const lifeExpEl = $('#life-exp');
const whatBtn = $('#what-btn');

let yearsClock = null;
// let daysClock = null;
let timeClock = null;
let nextClock = null;
let deathClock = null;

let dob = null;
let running = false;
let rafId = null;
let lastTick = 0;

function parseInputDate(v){
  if(!v) return null;
  // datetime-local gives local time string e.g. "1990-01-01T12:34"
  const d = new Date(v);
  return isNaN(d) ? null : d;
}

function pad(n, len=2){ return String(n).padStart(len,'0'); }

function update(now){
  if(!dob) return;
  const elapsed = now - dob.getTime();
  if(elapsed < 0){
    if(yearsClock) yearsClock.setTime(0);
    if(timeClock) timeClock.setTime(0);
    if(nextClock) nextClock.setTime(0);
    if(deathClock) deathClock.setTime(0);
    totalMsEl.textContent = 'Total milliseconds: —';
    return;
  }

  // compute components
  const ms = Math.floor(elapsed % 1000);
  const totalSeconds = Math.floor(elapsed / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const totalHours = Math.floor(totalMinutes / 60);
  const hours = totalHours % 24;
  const totalDays = Math.floor(totalHours / 24);

  // years: compute full years by incrementing from dob
  let y = dob.getFullYear();
  let anniversary = new Date(dob);
  anniversary.setFullYear(y + 1);
  let years = 0;
  while(anniversary.getTime() <= now){
    years++;
    y++;
    anniversary.setFullYear(y + 1);
  }

  // next birthday: find next occurrence after now
  const nowDate = new Date(now);
  let nextB = new Date(dob);
  nextB.setFullYear(nowDate.getFullYear());
  // if birthday this year has already passed or is exactly now, move to next year
  if(nextB.getTime() <= now) nextB.setFullYear(nextB.getFullYear() + 1);
  const remainingMs = Math.max(0, nextB.getTime() - now);
  const remainingSeconds = Math.ceil(remainingMs / 1000);

  // death estimate
  const lifeExpYears = Math.max(1, parseInt((lifeExpEl && lifeExpEl.value) || 80, 10));
  const deathDate = new Date(dob);
  deathDate.setFullYear(deathDate.getFullYear() + lifeExpYears);
  const remainingDeathMs = Math.max(0, deathDate.getTime() - now);
  // convert remaining milliseconds to years (approx using average year length)
  const msPerYear = 365.2425 * 24 * 3600 * 1000;
  const remainingDeathYears = Math.floor(remainingDeathMs / msPerYear);

  // Update flip clocks
  if(!yearsClock) yearsClock = new FlipClock(yearsFlipContainer, years, {clockFace: 'Counter', autoStart:false});
  else yearsClock.setTime(years);

  if(!timeClock) timeClock = new FlipClock(timeFlipContainer, totalSeconds, {clockFace: 'DailyCounter', autoStart:false});
  else timeClock.setTime(totalSeconds);

  if(!nextClock) nextClock = new FlipClock(nextFlipContainer, remainingSeconds, {clockFace: 'DailyCounter', autoStart:false});
  else nextClock.setTime(remainingSeconds);

  if(!deathClock) deathClock = new FlipClock(deathFlipContainer, remainingDeathYears, {clockFace: 'Counter', autoStart:false});
  else deathClock.setTime(remainingDeathYears);

  totalMsEl.textContent = `Total milliseconds: ${elapsed.toLocaleString()}`;
}

function tick(ts){
  // ts is high-res timestamp from requestAnimationFrame
  const now = Date.now();
  // throttle to ~20FPS (50ms) to reduce CPU while staying smooth
  if(ts - lastTick >= 50){
    update(now);
    lastTick = ts;
  }
  if(running) rafId = requestAnimationFrame(tick);
}

startBtn.addEventListener('click', ()=>{
  const parsed = parseInputDate(dobEl.value);
  if(parsed) dob = parsed;
  else dob = new Date(); // default to now
  running = true;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  resetBtn.disabled = false;
  lastTick = 0;
  if(rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
  // start flip clocks ticking visually (they update via setTime in update)
  if(yearsClock) yearsClock.stop();
  if(daysClock) daysClock.stop();
  if(timeClock) timeClock.stop();
});

pauseBtn.addEventListener('click', ()=>{
  running = false;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  if(rafId) cancelAnimationFrame(rafId);
});

resetBtn.addEventListener('click', ()=>{
  running = false;
  if(rafId) cancelAnimationFrame(rafId);
  dob = null;
  dobEl.value = '';
  lifeExpEl.value = '80';
  if(yearsClock) yearsClock.setTime(0);
  if(timeClock) timeClock.setTime(0);
  if(nextClock) nextClock.setTime(0);
  if(deathClock) deathClock.setTime(0);
  totalMsEl.textContent = 'Total milliseconds: —';
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  resetBtn.disabled = true;
});

whatBtn.addEventListener('click', ()=>{
  // open an external site in a new tab; change URL if you want a different destination
  window.open('https://neal.fun/life-stats', '_blank', 'noopener');
});

// initial state
pauseBtn.disabled = true;
resetBtn.disabled = true;
/* ...existing code... */