'use strict';

// ─── QUESTIONS ───────────────────────────────────────────────
const questions = [
  { q: "Which planet is known as the Red Planet?", options: ["Venus","Mars","Jupiter","Saturn"], answer: 1, category: "Science" },
  { q: "What is the chemical symbol for Gold?", options: ["Go","Gd","Au","Ag"], answer: 2, category: "Chemistry" },
  { q: "Who painted the Mona Lisa?", options: ["Michelangelo","Raphael","Leonardo da Vinci","Donatello"], answer: 2, category: "Art" },
  { q: "What is the largest ocean on Earth?", options: ["Atlantic","Indian","Arctic","Pacific"], answer: 3, category: "Geography" },
  { q: "Which language runs in a browser natively?", options: ["Python","Java","JavaScript","Ruby"], answer: 2, category: "Technology" },
  { q: "How many sides does a hexagon have?", options: ["5","6","7","8"], answer: 1, category: "Math" },
  { q: "What year did World War II end?", options: ["1943","1944","1945","1946"], answer: 2, category: "History" },
  { q: "Which element has atomic number 1?", options: ["Helium","Carbon","Oxygen","Hydrogen"], answer: 3, category: "Chemistry" },
  { q: "Who wrote 'Romeo and Juliet'?", options: ["Charles Dickens","William Shakespeare","Jane Austen","Leo Tolstoy"], answer: 1, category: "Literature" },
  { q: "What is the speed of light (approx)?", options: ["300,000 km/s","150,000 km/s","450,000 km/s","3,000 km/s"], answer: 0, category: "Physics" },
];

const TIMER_MAX = 15;
const CIRCUMFERENCE = 2 * Math.PI * 18; // r=18

// ─── STATE ───────────────────────────────────────────────────
let current = 0, score = 0, selected = null, timerCount = 0, timerID = null;
let results = []; // { correct, timedOut, chosen, correctIdx }

// ─── DOM ─────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const screens = { start: $('start-screen'), quiz: $('quiz-screen'), result: $('result-screen') };

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// ─── QUIZ LOGIC ──────────────────────────────────────────────
function startQuiz() {
  current = 0; score = 0; results = [];
  $('live-score').textContent = '0';
  showScreen('quiz');
  loadQuestion();
}

function loadQuestion() {
  const q = questions[current];
  selected = null;

  // Header
  $('q-counter').textContent = `Question ${current + 1} / ${questions.length}`;
  $('q-category').textContent = q.category;
  $('q-num-label').textContent = String(current + 1).padStart(2, '0');
  $('question-text').textContent = q.q;

  // Progress bar
  $('progress-bar').style.width = `${(current / questions.length) * 100}%`;

  // Options
  const grid = $('options-grid');
  grid.innerHTML = '';
  const labels = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="opt-label">${labels[i]}</span><span>${opt}</span>`;
    btn.addEventListener('click', () => selectAnswer(i));
    grid.appendChild(btn);
  });

  // Next btn
  const nextBtn = $('next-btn');
  nextBtn.disabled = true;
  nextBtn.textContent = current === questions.length - 1 ? 'Finish ✓' : 'Next →';

  // Timer
  startTimer();
}

function selectAnswer(idx) {
  if (selected !== null) return;
  selected = idx;
  clearInterval(timerID);

  const q = questions[current];
  const btns = $('options-grid').querySelectorAll('.option-btn');

  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.answer) btn.classList.add('correct');
    if (i === idx && idx !== q.answer) btn.classList.add('wrong');
    if (i === idx) btn.classList.add('selected');
  });

  const isCorrect = idx === q.answer;
  if (isCorrect) { score++; $('live-score').textContent = score; }

  results.push({ correct: isCorrect, timedOut: false, chosen: idx, correctIdx: q.answer, q: q.q, chosenText: q.options[idx], correctText: q.options[q.answer] });
  $('next-btn').disabled = false;
}

function timeOut() {
  clearInterval(timerID);
  selected = -1; // mark as timed out
  const q = questions[current];
  const btns = $('options-grid').querySelectorAll('.option-btn');
  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.answer) btn.classList.add('correct');
  });
  results.push({ correct: false, timedOut: true, chosen: -1, correctIdx: q.answer, q: q.q, chosenText: '—', correctText: q.options[q.answer] });
  $('next-btn').disabled = false;
}

function nextQuestion() {
  current++;
  if (current >= questions.length) { showResult(); return; }
  loadQuestion();
}

// ─── TIMER ───────────────────────────────────────────────────
function startTimer() {
  timerCount = TIMER_MAX;
  updateRing(timerCount);
  $('timer-text').textContent = timerCount;
  const wrap = $('quiz-screen');
  wrap.classList.remove('timer-urgent');

  clearInterval(timerID);
  timerID = setInterval(() => {
    timerCount--;
    updateRing(timerCount);
    $('timer-text').textContent = timerCount;
    if (timerCount <= 5) wrap.classList.add('timer-urgent');
    if (timerCount <= 0) { clearInterval(timerID); timeOut(); }
  }, 1000);
}

function updateRing(t) {
  const offset = CIRCUMFERENCE - (t / TIMER_MAX) * CIRCUMFERENCE;
  $('ring-fill').style.strokeDashoffset = offset;
}

// ─── RESULTS ─────────────────────────────────────────────────
function showResult() {
  clearInterval(timerID);
  $('progress-bar').style.width = '100%';

  const correct = results.filter(r => r.correct).length;
  const wrong   = results.filter(r => !r.correct && !r.timedOut).length;
  const skipped = results.filter(r => r.timedOut).length;
  const pct = (correct / questions.length) * 100;

  $('final-score').textContent = correct;
  $('correct-count').textContent = correct;
  $('wrong-count').textContent   = wrong;
  $('skip-count').textContent    = skipped;

  let emoji, title, sub;
  if (pct === 100) { emoji = '🏆'; title = 'Perfect Score!'; sub = 'You got every single question right. Incredible!'; }
  else if (pct >= 70) { emoji = '🎉'; title = 'Well Done!'; sub = 'You scored above average. Great knowledge!'; }
  else if (pct >= 40) { emoji = '📚'; title = 'Not Bad!'; sub = 'A solid attempt. A little more study will get you there!'; }
  else { emoji = '💪'; title = 'Keep Trying!'; sub = 'Every expert was once a beginner. Practice makes perfect!'; }

  $('result-trophy').textContent = emoji;
  $('result-title').textContent  = title;
  $('result-subtitle').textContent = sub;

  // Review items
  const review = $('result-review');
  review.innerHTML = '';
  results.forEach((r, i) => {
    const item = document.createElement('div');
    item.className = 'review-item ' + (r.timedOut ? 'ri-skip' : r.correct ? 'ri-correct' : 'ri-wrong');
    item.innerHTML = `
      <span class="ri-icon">${r.timedOut ? '⏰' : r.correct ? '✅' : '❌'}</span>
      <div>
        <div class="ri-q">Q${i+1}: ${r.q}</div>
        <div class="ri-ans">
          ${r.correct ? 'Correct: ' + r.correctText :
            r.timedOut ? 'Timed out — Answer: ' + r.correctText :
            'You chose: ' + r.chosenText + ' · Correct: ' + r.correctText}
        </div>
      </div>`;
    review.appendChild(item);
  });

  showScreen('result');
}

// ─── EVENTS ──────────────────────────────────────────────────
$('start-btn').addEventListener('click', startQuiz);
$('next-btn').addEventListener('click', nextQuestion);
$('restart-btn').addEventListener('click', startQuiz);
