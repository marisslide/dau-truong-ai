import { CHALLENGES, getClass } from './data.js';

const root = document.getElementById('viewRoot');
const modalRoot = document.getElementById('modalRoot');

let game = freshGame();

function freshGame() {
  const groupNames = ['Nhóm 1', 'Nhóm 2', 'Nhóm 3', 'Nhóm 4'];
  return {
    started: false, groupCount: 4, groupNames, challengeIndex: 0,
    phase: 'predict', activePrediction: null, activeJudgment: null,
    scores: groupNames.map(name => ({ name, points: 0, predictionPoints: 0, reviewPoints: 0, played: 0 })),
    history: []
  };
}

const escapeHtml = (str) => String(str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const classEmoji = id => getClass(id)?.emoji || '🐾';

document.querySelector('.brand').addEventListener('click', (event) => {
  event.preventDefault();
  renderGame();
});

function renderGame() {
  if (!game.started) { renderGameSetup(); return; }
  if (game.phase === 'finished') { renderGameFinished(); return; }
  const challenge = CHALLENGES[game.challengeIndex];
  const activeGroup = game.scores[game.challengeIndex % game.groupCount];
  const total = game.scores.reduce((sum, item) => sum + item.points, 0);
  const progress = (game.challengeIndex / CHALLENGES.length) * 100;
  const teamScore = game.scores.map((s, i) => `<div class="team-chip ${i === game.challengeIndex % game.groupCount ? 'active' : ''}"><span class="team-dot dot-${i % 6}"></span><b>${escapeHtml(s.name)}</b><strong>${s.points}</strong></div>`).join('');
  let stageHtml = '';
  if (game.phase === 'predict') {
    stageHtml = `<div class="game-question"><div class="question-label">LƯỢT CỦA ${escapeHtml(activeGroup.name.toUpperCase())}</div><h2>Em dự đoán máy sẽ phân loại hình ảnh này vào nhóm nào?</h2><div class="option-grid">${challenge.options.map((option, index) => `<button class="answer-option ${game.activePrediction === option.value ? 'selected' : ''}" data-prediction="${option.value}"><span class="option-emoji">${option.emoji}</span><b>${escapeHtml(option.label)}</b><span class="option-letter">${String.fromCharCode(65 + index)}</span></button>`).join('')}</div><button class="big-button confirm-button" id="confirmPrediction" ${game.activePrediction === null ? 'disabled' : ''}>CHỐT DỰ ĐOÁN ✨</button></div>`;
  } else if (game.phase === 'reveal') {
    const predictionMatches = game.activePrediction === challenge.output;
    stageHtml = `<div class="reveal-card"><div class="machine-eyebrow">🤖 KẾT QUẢ MÔ PHỎNG CỦA MÁY</div><div class="output-animal">${emojiForOutput(challenge)}</div><h2>${escapeHtml(challenge.outputLabel)}</h2><div class="compare-line ${predictionMatches ? 'match' : 'nomatch'}">${predictionMatches ? '✅' : '↔️'} Dự đoán của nhóm: <b>${escapeHtml(optionLabel(challenge, game.activePrediction))}</b></div><p>${predictionMatches ? 'Nhóm đã dự đoán đúng kết quả máy!' : 'Nhóm chưa đoán đúng kết quả máy lần này.'}</p><button class="big-button confirm-button" id="toJudgment">TIẾP THEO: KIỂM TRA MÁY</button></div>`;
  } else if (game.phase === 'judge') {
    stageHtml = `<div class="game-question judgment-question"><div class="question-label">NHIỆM VỤ THỨ HAI • KIỂM TRA KẾT QUẢ</div><h2>Theo em, máy phân loại đúng hay sai?</h2><div class="machine-summary"><span>${emojiForOutput(challenge)}</span><div><small>Máy đã trả lời</small><b>${escapeHtml(challenge.outputLabel)}</b></div></div><div class="judgment-grid"><button class="judgment-option correct ${game.activeJudgment === 'correct' ? 'selected' : ''}" data-judgment="correct"><span>✅</span><b>Máy phân loại đúng</b></button><button class="judgment-option wrong ${game.activeJudgment === 'wrong' ? 'selected' : ''}" data-judgment="wrong"><span>❌</span><b>Máy phân loại sai</b></button></div><button class="big-button confirm-button" id="confirmJudgment" ${game.activeJudgment === null ? 'disabled' : ''}>XÁC NHẬN ĐÁNH GIÁ</button></div>`;
  } else {
    const record = game.history[game.history.length - 1];
    stageHtml = `<div class="challenge-feedback"><div class="feedback-stars">${record.points === 2 ? '🌟 🌟' : record.points === 1 ? '⭐' : '💪'}</div><div class="question-label">THỬ THÁCH ${challenge.id} ĐÃ HOÀN THÀNH</div><h2>Nhóm nhận ${record.points}/2 điểm</h2><div class="point-breakdown"><div><small>Dự đoán kết quả máy</small><b>${record.predictionPoint ? '+1' : '+0'}</b></div><div><small>Đánh giá máy đúng/sai</small><b>${record.reviewPoint ? '+1' : '+0'}</b></div></div><p>${escapeHtml(challenge.explanation)}</p><button class="big-button confirm-button" id="nextChallenge">${challenge.id === 5 ? 'XEM KẾT QUẢ CUỐI CÙNG 🏆' : 'THỬ THÁCH TIẾP THEO →'}</button></div>`;
  }

  root.innerHTML = `
    <section class="game-topline"><div><div class="eyebrow">NÔNG TRẠI AI • THI ĐẤU THEO NHÓM</div><h1>ĐẤU TRƯỜNG AI 🏆</h1></div><div class="score-total"><small>TỔNG ĐIỂM CÁC NHÓM</small><b>${total}<small>/${CHALLENGES.length * 2}</small></b></div></section>
    <section class="game-progress panel"><div class="progress-head"><b>THỬ THÁCH ${challenge.id}/5</b><span>${challenge.title}</span><b>${activeGroup.name}</b></div><div class="progress-track"><i style="width:${Math.max(6, progress + 20)}%"></i></div><div class="team-chips">${teamScore}</div></section>
    <section class="game-stage panel">
      <div class="challenge-visual"><div class="challenge-visual-head"><span class="rule-badge">🔎 ${escapeHtml(challenge.rule)}</span><span class="round-badge">${challenge.id}/5</span></div><img src="${challenge.image}" alt="${escapeHtml(challenge.imageAlt)}" class="challenge-image"/><div class="buddy-coach"><div class="buddy-face">🤖</div><div><b>AI Buddy</b><small>${game.phase === 'predict' ? 'Mình đang chờ dự đoán của nhóm!' : game.phase === 'judge' ? 'Hãy kiểm tra kết quả của mình nhé!' : game.phase === 'reveal' ? 'Máy đã đưa ra kết quả rồi!' : 'Cùng xem nhóm được mấy điểm nhé!'}</small></div></div></div>
      <div class="challenge-interaction">${stageHtml}</div>
    </section>
    <section class="game-bottom"><div class="score-rule"><span>🎯</span><b>+1</b> Dự đoán đúng kết quả máy <i></i><span>🔍</span><b>+1</b> Đánh giá đúng/sai</div><button class="mini-outline" id="showScoreboard">📊 Bảng điểm</button><button class="mini-outline" id="exitGame">Thoát</button></section>
  `;
  bindGameEvents(challenge);
}

function emojiForOutput(challenge) {
  if (challenge.output === 'two-legs') return '🐾';
  if (challenge.output === 'feathers-beak') return '🐓';
  return classEmoji(challenge.output);
}
function optionLabel(challenge, value) { return challenge.options.find(o => o.value === value)?.label || value; }

function renderGameSetup() {
  root.innerHTML = `<section class="setup-layout"><div class="setup-hero"><div class="setup-buddy">🤖</div><div class="eyebrow">SẴN SÀNG CHƯA?</div><h1>ĐẤU TRƯỜNG AI</h1><p>Cùng dự đoán kết quả của máy và kiểm tra xem máy có phân loại đúng không nhé!</p><div class="setup-stats"><span>⭐ 5 thử thách</span><span>🏆 10 điểm tối đa</span><span>👥 Thi đấu nhóm</span></div></div><div class="setup-card panel"><h2>⚙️ Chuẩn bị đội chơi</h2><label class="setup-label">Số nhóm tham gia</label><div class="count-pick">${[2,3,4,5,6].map(n => `<button data-count="${n}" class="${game.groupCount === n ? 'selected' : ''}">${n} nhóm</button>`).join('')}</div><div class="group-name-list">${game.groupNames.slice(0, game.groupCount).map((name, i) => `<label class="group-name-row"><span class="team-dot dot-${i % 6}"></span><input data-group-name="${i}" value="${escapeHtml(name)}" maxlength="18" aria-label="Tên nhóm ${i + 1}" /></label>`).join('')}</div><button class="big-button start-game-button" id="startGame">BƯỚC VÀO ĐẤU TRƯỜNG 🚀</button><p class="setup-hint">Mỗi thử thách có 2 điểm: dự đoán kết quả máy và kiểm tra máy đúng hay sai.</p></div></section>`;
  root.querySelectorAll('[data-count]').forEach(btn => btn.addEventListener('click', () => {
    const count = Number(btn.dataset.count);
    const oldNames = [...game.groupNames];
    game.groupCount = count;
    game.groupNames = Array.from({ length: Math.max(count, oldNames.length) }, (_, i) => oldNames[i] || `Nhóm ${i + 1}`);
    renderGameSetup();
  }));
  root.querySelectorAll('[data-group-name]').forEach(input => input.addEventListener('input', () => { game.groupNames[Number(input.dataset.groupName)] = input.value; }));
  document.getElementById('startGame').addEventListener('click', () => {
    game.started = true;
    game.scores = game.groupNames.slice(0, game.groupCount).map(name => ({ name: name.trim() || 'Nhóm', points: 0, predictionPoints: 0, reviewPoints: 0, played: 0 }));
    game.challengeIndex = 0; game.phase = 'predict'; game.activePrediction = null; game.activeJudgment = null; game.history = [];
    renderGame();
  });
}

function bindGameEvents(challenge) {
  root.querySelectorAll('[data-prediction]').forEach(btn => btn.addEventListener('click', () => { game.activePrediction = btn.dataset.prediction; renderGame(); }));
  root.querySelectorAll('[data-judgment]').forEach(btn => btn.addEventListener('click', () => { game.activeJudgment = btn.dataset.judgment; renderGame(); }));
  document.getElementById('confirmPrediction')?.addEventListener('click', () => { if (game.activePrediction !== null) { game.phase = 'reveal'; renderGame(); } });
  document.getElementById('toJudgment')?.addEventListener('click', () => { game.phase = 'judge'; game.activeJudgment = null; renderGame(); });
  document.getElementById('confirmJudgment')?.addEventListener('click', () => {
    if (!game.activeJudgment) return;
    const predictionPoint = game.activePrediction === challenge.output ? 1 : 0;
    const reviewPoint = game.activeJudgment === challenge.judgment ? 1 : 0;
    const points = predictionPoint + reviewPoint;
    const teamIndex = game.challengeIndex % game.groupCount;
    const team = game.scores[teamIndex];
    // Score exactly once: phase transition locks the confirmation button.
    if (game.phase !== 'judge') return;
    team.points += points; team.predictionPoints += predictionPoint; team.reviewPoints += reviewPoint; team.played += 1;
    game.history.push({ challengeId: challenge.id, team: team.name, prediction: game.activePrediction, judgment: game.activeJudgment, predictionPoint, reviewPoint, points });
    game.phase = 'result'; renderGame();
  });
  document.getElementById('nextChallenge')?.addEventListener('click', () => {
    if (game.challengeIndex >= CHALLENGES.length - 1) game.phase = 'finished';
    else { game.challengeIndex += 1; game.phase = 'predict'; game.activePrediction = null; game.activeJudgment = null; }
    renderGame();
  });
  document.getElementById('showScoreboard')?.addEventListener('click', showScoreboardModal);
  document.getElementById('exitGame')?.addEventListener('click', () => {
    if (confirm('Bạn muốn thoát trò chơi và quay lại phần chuẩn bị?')) { game = freshGame(); renderGameSetup(); }
  });
}

function showScoreboardModal() {
  const rows = game.scores.map((s, i) => `<div class="scoreboard-row"><span class="team-dot dot-${i % 6}"></span><b>${escapeHtml(s.name)}</b><small>${s.played}/5 lượt</small><strong>${s.points} điểm</strong></div>`).join('');
  modalRoot.innerHTML = `<div class="modal-backdrop"><section class="score-modal"><div class="modal-title"><b>🏆 BẢNG ĐIỂM CÁC NHÓM</b><button class="icon-close" id="closeScore">×</button></div>${rows}<button class="big-button" id="closeScore2">ĐÓNG</button></section></div>`;
  document.getElementById('closeScore').addEventListener('click', () => modalRoot.innerHTML = '');
  document.getElementById('closeScore2').addEventListener('click', () => modalRoot.innerHTML = '');
}

function renderGameFinished() {
  const maxForTeam = (teamIndex) => CHALLENGES.filter((_, index) => index % game.groupCount === teamIndex).length * 2;
  const sorted = [...game.scores].map((team, index) => ({ ...team, maxPoints: maxForTeam(index), rate: maxForTeam(index) ? team.points / maxForTeam(index) : 0 })).sort((a, b) => b.rate - a.rate || b.points - a.points);
  const total = sorted.reduce((sum, team) => sum + team.points, 0);
  const winner = sorted[0];
  const award = winner.rate >= .9 ? 'SIÊU CHIẾN BINH AI' : winner.rate >= .7 ? 'CHIẾN BINH AI TÀI BA' : winner.rate >= .5 ? 'NHÀ KHÁM PHÁ AI' : 'CHIẾN BINH AI ĐANG TIẾN BỘ';
  root.innerHTML = `<section class="final-screen panel"><div class="confetti">✨ ⭐ 🎉 🌟 ✨</div><div class="final-trophy">🏆</div><div class="eyebrow">HÀNH TRÌNH ĐÃ HOÀN THÀNH • TOÀN ĐẤU TRƯỜNG ${total}/10 ĐIỂM</div><h1>CHÚC MỪNG CÁC CHIẾN BINH AI!</h1><p>Chúng mình đã cùng dự đoán và kiểm tra kết quả của máy.</p><div class="winner-card"><small>NHÓM DẪN ĐẦU THEO TỶ LỆ ĐIỂM</small><h2>${escapeHtml(winner.name)}</h2><b>${winner.points}/${winner.maxPoints} điểm</b><span>${award}</span></div><div class="final-score-list">${sorted.map((s, i) => `<div class="scoreboard-row"><span>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '⭐'}</span><b>${escapeHtml(s.name)}</b><small>${s.played} lượt</small><strong>${s.points}/${s.maxPoints}</strong></div>`).join('')}</div><div class="final-message">🤖 AI có thể giúp chúng ta phân loại hình ảnh, nhưng con người cần quan sát và kiểm tra kết quả của máy nhé!</div><div class="final-actions"><button class="big-button" id="playAgain">CHƠI LẠI ↻</button></div></section>`;
  document.getElementById('playAgain').addEventListener('click', () => { game = freshGame(); renderGameSetup(); });
}

renderGame();
