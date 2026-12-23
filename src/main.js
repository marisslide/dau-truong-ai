import { pickRandomChallenges } from './data.js';

const root = document.getElementById('viewRoot');
const modalRoot = document.getElementById('modalRoot');

let timerInterval = null;
let audioCtx = null;
let game = freshGame();

function freshGame(keepName = '') {
  stopTimer();
  return {
    started: false,
    groupName: keepName,
    challenges: [],
    challengeIndex: 0,
    phase: 'predict',
    activePrediction: null,
    activeJudgment: null,
    points: 0,
    predictionPoints: 0,
    reviewPoints: 0,
    startTime: null,
    elapsedSeconds: 0,
    questionStartTime: null,
    history: []
  };
}

const escapeHtml = (str) => String(str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function formatTime(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function startTimer() {
  stopTimer();
  game.startTime = Date.now();
  game.elapsedSeconds = 0;
  timerInterval = setInterval(() => {
    if (!game.started || game.phase === 'finished') { stopTimer(); return; }
    game.elapsedSeconds = Math.floor((Date.now() - game.startTime) / 1000);
    const el = document.getElementById('liveTimer');
    if (el) el.textContent = formatTime(game.elapsedSeconds);
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function playSound(type) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    if (type === 'select') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.08);
    } else if (type === 'correct') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.11, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.22);
      });
    } else if (type === 'wrong') {
      [300, 230].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.06, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.18);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + i * 0.11); osc.stop(now + i * 0.11 + 0.18);
      });
    }
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

document.querySelector('.brand').addEventListener('click', (event) => {
  event.preventDefault();
  renderGame();
});

function renderGame() {
  if (!game.started) { renderGameSetup(); return; }
  if (game.phase === 'finished') { renderGameFinished(); return; }

  const challenge = game.challenges[game.challengeIndex];
  const totalQuestions = game.challenges.length;
  const maxPoints = totalQuestions * 2;
  const progress = ((game.challengeIndex + (game.phase === 'result' ? 1 : 0)) / totalQuestions) * 100;

  let stageHtml = '';
  if (game.phase === 'predict') {
    stageHtml = `
      <div class="game-question">
        <div class="question-label">NHÓM: ${escapeHtml(game.groupName.toUpperCase())} • BƯỚC 1: DỰ ĐOÁN</div>
        <h2>Em dự đoán máy sẽ phân loại hình ảnh này vào nhóm nào?</h2>
        <div class="option-grid">
          ${challenge.options.map((option, index) => `
            <button class="answer-option ${game.activePrediction === option.value ? 'selected' : ''}" data-prediction="${option.value}">
              <span class="option-emoji">${option.emoji}</span>
              <b>${escapeHtml(option.label)}</b>
              <span class="option-letter">${String.fromCharCode(65 + index)}</span>
            </button>`).join('')}
        </div>
        <button class="big-button confirm-button" id="confirmPrediction" ${game.activePrediction === null ? 'disabled' : ''}>CHỐT DỰ ĐOÁN ✨</button>
      </div>`;
  } else if (game.phase === 'reveal') {
    const predictionMatches = game.activePrediction === challenge.output;
    stageHtml = `
      <div class="reveal-card ${predictionMatches ? 'effect-correct' : 'effect-wrong'}">
        <div class="machine-eyebrow">🤖 KẾT QUẢ MÔ PHỎNG CỦA MÁY</div>
        <div class="output-animal">${challenge.outputEmoji}</div>
        <h2>${escapeHtml(challenge.outputLabel)}</h2>
        <div class="compare-line ${predictionMatches ? 'match' : 'nomatch'}">
          ${predictionMatches ? '✅' : '❌'} Dự đoán của nhóm: <b>${escapeHtml(optionLabel(challenge, game.activePrediction))}</b>
        </div>
        <p>${predictionMatches ? 'Tuyệt vời! Nhóm đã dự đoán đúng kết quả máy (+1 điểm)!' : 'Tiếc quá! Nhóm chưa đoán đúng kết quả máy lần này.'}</p>
        <button class="big-button confirm-button" id="toJudgment">TIẾP THEO: KIỂM TRA MÁY →</button>
      </div>`;
  } else if (game.phase === 'judge') {
    stageHtml = `
      <div class="game-question judgment-question">
        <div class="question-label">BƯỚC 2: KIỂM TRA KẾT QUẢ CỦA MÁY</div>
        <h2>Theo em, máy phân loại đúng hay sai?</h2>
        <div class="machine-summary">
          <span>${challenge.outputEmoji}</span>
          <div><small>Máy đã trả lời</small><b>${escapeHtml(challenge.outputLabel)}</b></div>
        </div>
        <div class="judgment-grid">
          <button class="judgment-option correct ${game.activeJudgment === 'correct' ? 'selected' : ''}" data-judgment="correct">
            <span>✅</span><b>Máy phân loại đúng</b>
          </button>
          <button class="judgment-option wrong ${game.activeJudgment === 'wrong' ? 'selected' : ''}" data-judgment="wrong">
            <span>❌</span><b>Máy phân loại sai</b>
          </button>
        </div>
        <button class="big-button confirm-button" id="confirmJudgment" ${game.activeJudgment === null ? 'disabled' : ''}>XÁC NHẬN ĐÁNH GIÁ</button>
      </div>`;
  } else {
    const record = game.history[game.history.length - 1];
    const effectClass = record.points > 0 ? 'effect-correct' : 'effect-wrong';
    stageHtml = `
      <div class="challenge-feedback ${effectClass}">
        <div class="feedback-stars">${record.points === 2 ? '🌟 🌟' : record.points === 1 ? '⭐' : '💪'}</div>
        <div class="question-label">CÂU ${game.challengeIndex + 1}/${totalQuestions} ĐÃ HOÀN THÀNH • ${record.timeSpent}s</div>
        <h2>Nhóm nhận ${record.points}/2 điểm</h2>
        <div class="point-breakdown">
          <div class="${record.predictionPoint ? 'point-hit' : 'point-miss'}"><small>Dự đoán kết quả máy</small><b>${record.predictionPoint ? '+1 ✅' : '+0 ❌'}</b></div>
          <div class="${record.reviewPoint ? 'point-hit' : 'point-miss'}"><small>Đánh giá máy đúng/sai</small><b>${record.reviewPoint ? '+1 ✅' : '+0 ❌'}</b></div>
        </div>
        <p>${escapeHtml(challenge.explanation)}</p>
        <button class="big-button confirm-button" id="nextChallenge">${game.challengeIndex === totalQuestions - 1 ? 'XEM KẾT QUẢ CUỐI CÙNG 🏆' : 'CÂU TIẾP THEO →'}</button>
      </div>`;
  }

  root.innerHTML = `
    <section class="game-topline">
      <div>
        <div class="eyebrow">NÔNG TRẠI AI • NGÂN HÀNG 20 CÂU HỎI</div>
        <h1>ĐẤU TRƯỜNG AI 🏆</h1>
      </div>
      <div class="hud-stats">
        <div class="hud-pill timer-pill"><small>THỜI GIAN</small><b id="liveTimer">⏱️ ${formatTime(game.elapsedSeconds)}</b></div>
        <div class="score-total"><small>ĐIỂM NHÓM</small><b>${game.points}<small>/${maxPoints}</small></b></div>
      </div>
    </section>
    <section class="game-progress panel">
      <div class="progress-head">
        <b>CÂU HỎI ${game.challengeIndex + 1}/${totalQuestions}</b>
        <span>${escapeHtml(challenge.title)}</span>
        <b>👥 ${escapeHtml(game.groupName)}</b>
      </div>
      <div class="progress-track"><i style="width:${Math.max(8, progress)}%"></i></div>
    </section>
    <section class="game-stage panel">
      <div class="challenge-visual">
        <div class="challenge-visual-head">
          <span class="rule-badge">🔎 ${escapeHtml(challenge.rule)}</span>
          <span class="round-badge">${game.challengeIndex + 1}/${totalQuestions}</span>
        </div>
        <img src="${challenge.image}" alt="${escapeHtml(challenge.imageAlt)}" class="challenge-image"/>
        <div class="buddy-coach">
          <div class="buddy-face">🤖</div>
          <div><b>AI Buddy</b><small>${game.phase === 'predict' ? 'Mình đang chờ dự đoán của nhóm!' : game.phase === 'judge' ? 'Hãy kiểm tra kết quả của mình nhé!' : game.phase === 'reveal' ? 'Máy đã đưa ra kết quả rồi!' : 'Cùng xem nhóm được mấy điểm nhé!'}</small></div>
        </div>
      </div>
      <div class="challenge-interaction">${stageHtml}</div>
    </section>
    <section class="game-bottom">
      <div class="score-rule"><span>🎯</span><b>+1</b> Dự đoán kết quả máy <i></i><span>🔍</span><b>+1</b> Đánh giá đúng/sai</div>
      <button class="mini-outline" id="exitGame">🚪 Đổi nhóm / Thoát</button>
    </section>
  `;
  bindGameEvents(challenge);
}

function optionLabel(challenge, value) {
  return challenge.options.find(o => o.value === value)?.label || value;
}

function renderGameSetup() {
  root.innerHTML = `
    <section class="setup-layout">
      <div class="setup-hero">
        <div class="setup-buddy">🤖</div>
        <div class="eyebrow">SẴN SÀNG CHƯA?</div>
        <h1>ĐẤU TRƯỜNG AI</h1>
        <p>Cùng dự đoán kết quả của máy và kiểm tra xem máy phân loại chó, mèo, gà, vịt đúng hay sai nhé!</p>
        <div class="setup-stats">
          <span>🎲 5 câu ngẫu nhiên / 20 câu</span>
          <span>⏱️ Tính thời gian &amp; điểm</span>
          <span>🐾 Chó • Mèo • Gà • Vịt</span>
        </div>
      </div>
      <div class="setup-card panel">
        <h2>✏️ Nhập thông tin nhóm</h2>
        <label class="setup-label" for="groupNameInput">Tên nhóm của em</label>
        <div class="single-group-input" id="groupInputWrap">
          <span>👥</span>
          <input id="groupNameInput" type="text" value="${escapeHtml(game.groupName)}" placeholder="Ví dụ: Nhóm Thỏ Trắng" maxlength="24" autocomplete="off" />
        </div>
        <div class="input-hint" id="inputHint">Điền tên nhóm để bắt đầu nhận 5 thử thách ngẫu nhiên!</div>
        <button class="big-button start-game-button" id="startGame">BƯỚC VÀO ĐẤU TRƯỜNG 🚀</button>
        <p class="setup-hint">Mỗi câu có tối đa 2 điểm: +1 dự đoán đúng kết quả máy và +1 kiểm tra máy đúng/sai.</p>
      </div>
    </section>`;

  const input = document.getElementById('groupNameInput');
  const wrap = document.getElementById('groupInputWrap');
  const hint = document.getElementById('inputHint');

  const start = () => {
    const name = input.value.trim();
    if (!name) {
      wrap.classList.remove('input-error');
      void wrap.offsetWidth;
      wrap.classList.add('input-error');
      hint.textContent = '⚠️ Em hãy điền tên nhóm trước khi bắt đầu nhé!';
      hint.classList.add('error-text');
      input.focus();
      playSound('wrong');
      return;
    }
    playSound('select');
    game = freshGame(name);
    game.started = true;
    game.challenges = pickRandomChallenges(5);
    game.questionStartTime = Date.now();
    startTimer();
    renderGame();
  };

  input.addEventListener('input', () => {
    game.groupName = input.value;
    wrap.classList.remove('input-error');
    hint.textContent = 'Điền tên nhóm để bắt đầu nhận 5 thử thách ngẫu nhiên!';
    hint.classList.remove('error-text');
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') start();
  });
  document.getElementById('startGame').addEventListener('click', start);
}

function bindGameEvents(challenge) {
  root.querySelectorAll('[data-prediction]').forEach(btn => btn.addEventListener('click', () => {
    game.activePrediction = btn.dataset.prediction;
    playSound('select');
    renderGame();
    const selectedBtn = root.querySelector(`[data-prediction="${game.activePrediction}"]`);
    selectedBtn?.classList.add('pop-select');
  }));

  root.querySelectorAll('[data-judgment]').forEach(btn => btn.addEventListener('click', () => {
    game.activeJudgment = btn.dataset.judgment;
    playSound('select');
    renderGame();
    const selectedBtn = root.querySelector(`[data-judgment="${game.activeJudgment}"]`);
    selectedBtn?.classList.add('pop-select');
  }));

  document.getElementById('confirmPrediction')?.addEventListener('click', () => {
    if (game.activePrediction === null) return;
    const predictionMatches = game.activePrediction === challenge.output;
    playSound(predictionMatches ? 'correct' : 'wrong');
    game.phase = 'reveal';
    renderGame();
  });

  document.getElementById('toJudgment')?.addEventListener('click', () => {
    playSound('select');
    game.phase = 'judge';
    game.activeJudgment = null;
    renderGame();
  });

  document.getElementById('confirmJudgment')?.addEventListener('click', () => {
    if (!game.activeJudgment || game.phase !== 'judge') return;
    const predictionPoint = game.activePrediction === challenge.output ? 1 : 0;
    const reviewPoint = game.activeJudgment === challenge.judgment ? 1 : 0;
    const points = predictionPoint + reviewPoint;
    const timeSpent = Math.max(1, Math.round((Date.now() - (game.questionStartTime || Date.now())) / 1000));

    game.points += points;
    game.predictionPoints += predictionPoint;
    game.reviewPoints += reviewPoint;
    game.history.push({
      challengeId: challenge.id,
      title: challenge.title,
      predictionPoint,
      reviewPoint,
      points,
      timeSpent
    });
    playSound(reviewPoint ? 'correct' : 'wrong');
    game.phase = 'result';
    renderGame();
  });

  document.getElementById('nextChallenge')?.addEventListener('click', () => {
    playSound('select');
    if (game.challengeIndex >= game.challenges.length - 1) {
      game.elapsedSeconds = Math.floor((Date.now() - game.startTime) / 1000);
      stopTimer();
      game.phase = 'finished';
    } else {
      game.challengeIndex += 1;
      game.phase = 'predict';
      game.activePrediction = null;
      game.activeJudgment = null;
      game.questionStartTime = Date.now();
    }
    renderGame();
  });

  document.getElementById('exitGame')?.addEventListener('click', () => {
    if (confirm('Bạn muốn thoát trò chơi và quay lại màn hình nhập tên nhóm?')) {
      game = freshGame(game.groupName);
      renderGameSetup();
    }
  });
}

function renderGameFinished() {
  const maxPoints = game.challenges.length * 2;
  const rate = maxPoints ? game.points / maxPoints : 0;
  const award = rate >= 0.9 ? 'SIÊU CHIẾN BINH AI' : rate >= 0.7 ? 'CHIẾN BINH AI TÀI BA' : rate >= 0.5 ? 'NHÀ KHÁM PHÁ AI' : 'CHIẾN BINH AI ĐANG TIẾN BỘ';

  root.innerHTML = `
    <section class="final-screen panel effect-correct">
      <div class="confetti">✨ ⭐ 🎉 🌟 ✨</div>
      <div class="final-trophy">🏆</div>
      <div class="eyebrow">HOÀN THÀNH 5 THỬ THÁCH NGẪU NHIÊN</div>
      <h1>CHÚC MỪNG ${escapeHtml(game.groupName.toUpperCase())}!</h1>
      <p>Nhóm đã hoàn thành phần dự đoán và kiểm tra kết quả của máy.</p>
      <div class="final-summary-grid">
        <div class="winner-card">
          <small>TỔNG ĐIỂM ĐẠT ĐƯỢC</small>
          <b>${game.points}/${maxPoints} điểm</b>
          <span>${award}</span>
        </div>
        <div class="winner-card time-card">
          <small>THỜI GIAN HOÀN THÀNH</small>
          <b>⏱️ ${formatTime(game.elapsedSeconds)}</b>
          <span>Trung bình ${Math.round(game.elapsedSeconds / game.challenges.length)} giây/câu</span>
        </div>
      </div>
      <div class="final-score-list">
        ${game.history.map((item, i) => `
          <div class="scoreboard-row">
            <span>${item.points === 2 ? '🌟' : item.points === 1 ? '⭐' : '💪'}</span>
            <b>Câu ${i + 1}: ${escapeHtml(item.title)}</b>
            <small>${item.timeSpent}s</small>
            <strong>${item.points}/2 điểm</strong>
          </div>`).join('')}
      </div>
      <div class="final-message">🤖 AI có thể giúp chúng ta phân loại hình ảnh, nhưng con người cần quan sát và kiểm tra kết quả của máy nhé!</div>
      <div class="final-actions">
        <button class="big-button" id="playAgain">CHƠI LẠI (5 CÂU MỚI) ↻</button>
      </div>
    </section>`;

  document.getElementById('playAgain').addEventListener('click', () => {
    playSound('select');
    game = freshGame(game.groupName);
    renderGameSetup();
  });
}

renderGame();
