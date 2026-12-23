import { CLASSES, TRAINING_SAMPLES, CHALLENGES, getClass } from './data.js';

const root = document.getElementById('viewRoot');
const modalRoot = document.getElementById('modalRoot');
const modelPill = document.getElementById('modelPill');
const modelStatusText = document.getElementById('modelStatus');

let currentView = 'classifier';
let aiModel = null;
let modelReady = false;
let modelError = '';
let referenceVectors = [];
let customSamples = readCustomSamples();
let selectedImage = null;
let lastResult = null;
let videoStream = null;
let trainingUploadData = null;
let game = freshGame();

function readCustomSamples() {
  try { return JSON.parse(localStorage.getItem('dau-truong-ai-custom-samples') || '[]'); }
  catch { return []; }
}
function saveCustomSamples() {
  try { localStorage.setItem('dau-truong-ai-custom-samples', JSON.stringify(customSamples)); }
  catch { alert('Bộ nhớ thiết bị đã đầy. Hãy xóa bớt ảnh mẫu tự thêm nhé.'); }
}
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
const className = id => getClass(id)?.name || id;
const classEmoji = id => getClass(id)?.emoji || '🐾';
const sampleCounts = Object.fromEntries(CLASSES.map(c => [c.id, TRAINING_SAMPLES.filter(s => s.label === c.id).length + customSamples.filter(s => s.label === c.id).length]));

function updateModelPill() {
  modelPill.classList.toggle('ready', modelReady);
  modelPill.classList.toggle('error', !!modelError);
  modelStatusText.textContent = modelReady ? 'AI đã sẵn sàng' : modelError ? 'AI chưa kết nối' : 'Đang tải mô hình AI…';
}

function setView(view) {
  currentView = view;
  document.querySelectorAll('.nav-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.view === view));
  if (view === 'classifier') renderClassifier();
  else if (view === 'game') renderGame();
  else renderGuide();
}

document.querySelectorAll('.nav-tab').forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.view)));
document.querySelector('.brand').addEventListener('click', (event) => { event.preventDefault(); setView('classifier'); });

function renderClassifier() {
  const sampleHtml = CLASSES.map(c => `
    <div class="class-sample-card ${c.color}">
      <div class="class-sample-icon">${c.emoji}</div>
      <div class="class-sample-meta"><b>${c.name}</b><small>${sampleCounts[c.id]} ảnh mẫu</small></div>
    </div>`).join('');
  const preview = selectedImage
    ? `<img class="user-preview" src="${selectedImage.src}" alt="Ảnh đã chọn" />`
    : `<div class="preview-placeholder"><div class="placeholder-emoji">🐶 🐱 🐓 🦆</div><b>Đưa hình ảnh cho AI Buddy nhé!</b><small>Chụp ảnh thật hoặc chọn ảnh thẻ trong thư viện.</small></div>`;
  const resultHtml = lastResult ? renderPredictionResult(lastResult) : `
    <div class="result-empty"><div class="result-orbit">🤖</div><b>AI Buddy đang chờ ảnh</b><p>Khi có ảnh, Buddy sẽ quan sát và thử nhận diện chó, mèo, gà hoặc vịt.</p></div>`;

  root.innerHTML = `
    <section class="page-heading">
      <div><div class="eyebrow">HỌC CÙNG AI BUDDY</div><h1>Máy phân loại động vật <span>🐾</span></h1><p>Chụp ảnh hoặc tải ảnh lên để AI thử nhận diện 4 loài vật quen thuộc.</p></div>
      <div class="heading-bubble"><span>🤖</span><div><b>Xin chào!</b><small>Mình đã học 12 ảnh mẫu của các bạn.</small></div></div>
    </section>
    <section class="classifier-layout">
      <article class="panel input-panel">
        <div class="panel-title"><span class="step-icon blue">📸</span><div><b>1. Chọn hình ảnh</b><small>Ảnh thật hoặc ảnh thẻ đều được</small></div></div>
        <div class="image-stage ${selectedImage ? 'has-image' : ''}" id="imageStage">${preview}</div>
        <div class="action-row">
          <button class="action-button primary" id="openCamera"><span>📷</span> Mở camera</button>
          <button class="action-button secondary" id="openUpload"><span>🖼️</span> Tải ảnh lên</button>
          <input id="photoInput" type="file" accept="image/*" hidden />
        </div>
        <div class="scan-actions">
          <button class="big-button scan-button" id="scanImage" ${!selectedImage || !modelReady ? 'disabled' : ''}>✨ QUÉT HÌNH ẢNH</button>
          <button class="text-button" id="clearImage" ${!selectedImage ? 'disabled' : ''}>Chọn ảnh khác</button>
        </div>
        <div class="small-note">🔒 Ảnh được phân tích ngay trên trình duyệt, không tự động tải lên máy chủ.</div>
      </article>
      <article class="panel result-panel">
        <div class="panel-title"><span class="step-icon purple">🧠</span><div><b>2. Kết quả của AI Buddy</b><small>Máy dự đoán và hiển thị mức độ phù hợp</small></div></div>
        <div id="resultArea">${resultHtml}</div>
      </article>
    </section>
    <section class="training-strip panel">
      <div class="training-head"><div><b>📚 Bộ ảnh mẫu AI đã học</b><small>12 hình được cắt từ ảnh SGK bạn gửi • 3 hình cho mỗi loài</small></div><button class="outline-button" id="addTraining">＋ Bổ sung ảnh mẫu</button><input id="trainingInput" type="file" accept="image/*" hidden /></div>
      <div class="sample-groups">${sampleHtml}</div>
    </section>
    <div class="model-footnote ${modelError ? 'warning' : ''}">${modelReady ? '✅ Mô hình MobileNet đã tải. Bộ ảnh SGK đang được dùng làm thư viện ảnh tham chiếu để phân loại kiểu học nhanh (few-shot).' : modelError ? `⚠️ ${escapeHtml(modelError)} Bạn vẫn có thể vào Đấu trường AI để chơi phần mô phỏng.` : '⏳ Đang nạp mô hình thị giác máy tính và chuẩn bị 12 ảnh mẫu…'}</div>
  `;

  document.getElementById('openCamera').addEventListener('click', openCamera);
  document.getElementById('openUpload').addEventListener('click', () => document.getElementById('photoInput').click());
  document.getElementById('photoInput').addEventListener('change', e => acceptImageFile(e.target.files?.[0]));
  document.getElementById('scanImage').addEventListener('click', classifySelectedImage);
  document.getElementById('clearImage').addEventListener('click', () => { selectedImage = null; lastResult = null; renderClassifier(); });
  document.getElementById('addTraining').addEventListener('click', () => document.getElementById('trainingInput').click());
  document.getElementById('trainingInput').addEventListener('change', e => prepareTrainingUpload(e.target.files?.[0]));
  if (lastResult) attachResultButton();
}

function renderPredictionResult(result) {
  if (result.unknown) {
    return `<div class="result-card unknown-result"><div class="result-animal">🤔</div><div class="result-kicker">AI BUDDY CHƯA CHẮC CHẮN</div><h2>Mình chưa nhận ra!</h2><p>${escapeHtml(result.reason || 'Ảnh có thể không thuộc 4 nhóm đã học hoặc chưa đủ rõ.')}</p><div class="confidence-caption">Độ khớp cao nhất với ảnh mẫu: <b>${result.confidence}%</b></div><button class="outline-button" id="retryScan">Thử ảnh khác</button></div>`;
  }
  const c = getClass(result.label);
  const bars = CLASSES.map(item => `<div class="score-line"><span>${item.emoji} ${item.name}</span><div class="score-track"><i style="width:${result.scores[item.id] || 0}%"></i></div><b>${result.scores[item.id] || 0}%</b></div>`).join('');
  return `<div class="result-card success-result"><div class="result-animal">${c?.emoji || '🐾'}</div><div class="result-kicker">AI BUDDY DỰ ĐOÁN</div><h2>${c?.name || 'Chưa xác định'}!</h2><p>${escapeHtml(result.reason || 'Mình đã so sánh hình ảnh với các nhóm đã học.')}</p><div class="confidence-caption">Độ khớp với bộ ảnh mẫu: <b>${result.confidence}%</b></div><div class="score-lines">${bars}</div><div class="model-disclaimer">Đây là mức độ khớp ước tính từ mô hình và ảnh tham chiếu, không phải lời bảo đảm AI luôn đúng.</div><button class="outline-button" id="retryScan">Quét ảnh khác</button></div>`;
}

function attachResultButton() {
  document.getElementById('retryScan')?.addEventListener('click', () => { selectedImage = null; lastResult = null; renderClassifier(); });
}

async function acceptImageFile(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) { alert('Bạn hãy chọn một tệp hình ảnh nhé.'); return; }
  if (file.size > 12 * 1024 * 1024) { alert('Ảnh hơi lớn. Hãy chọn ảnh dưới 12 MB nhé.'); return; }
  const src = await fileToDataUrl(file);
  selectedImage = { src, name: file.name || 'Ảnh đã chọn' };
  lastResult = null;
  renderClassifier();
}
function fileToDataUrl(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); }); }

async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    alert('Camera cần trang web HTTPS và trình duyệt hỗ trợ. Bạn có thể dùng nút Tải ảnh lên thay thế.');
    return;
  }
  try {
    videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    modalRoot.innerHTML = `<div class="modal-backdrop"><section class="camera-modal"><div class="modal-title"><b>📷 Chụp ảnh con vật</b><button class="icon-close" id="closeCamera">×</button></div><video id="cameraVideo" autoplay playsinline muted></video><div class="camera-hint">Đưa con vật vào giữa khung hình rồi chụp nhé!</div><div class="camera-controls"><button class="outline-button" id="switchCamera">🔄 Đổi camera</button><button class="big-button" id="capturePhoto">● Chụp ảnh</button></div></section></div>`;
    const video = document.getElementById('cameraVideo');
    video.srcObject = videoStream;
    await video.play();
    document.getElementById('closeCamera').addEventListener('click', closeCamera);
    document.getElementById('capturePhoto').addEventListener('click', () => {
      const canvas = document.createElement('canvas'); canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      selectedImage = { src: canvas.toDataURL('image/jpeg', 0.9), name: 'Ảnh chụp camera' };
      lastResult = null; closeCamera(); renderClassifier();
    });
    document.getElementById('switchCamera').addEventListener('click', async () => {
      const current = videoStream?.getVideoTracks()[0]?.getSettings()?.facingMode;
      stopCameraStream();
      videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: current === 'user' ? 'environment' : 'user' }, audio: false });
      video.srcObject = videoStream; await video.play();
    });
  } catch (error) {
    closeCamera();
    alert('Không mở được camera. Hãy kiểm tra quyền truy cập camera hoặc dùng chức năng tải ảnh lên.');
  }
}
function stopCameraStream() { videoStream?.getTracks().forEach(track => track.stop()); videoStream = null; }
function closeCamera() { stopCameraStream(); modalRoot.innerHTML = ''; }

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img); img.onerror = () => reject(new Error('Không tải được ảnh.')); img.src = src;
  });
}
function normalizeVector(values) {
  let sum = 0; for (const value of values) sum += value * value;
  const norm = Math.sqrt(sum) || 1;
  return Array.from(values, value => value / norm);
}
async function embeddingFromImage(imageElement) {
  const tensor = aiModel.infer(imageElement, true);
  const vector = normalizeVector(tensor.dataSync());
  tensor.dispose();
  return vector;
}
function cosine(a, b) {
  let sum = 0; const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) sum += a[i] * b[i];
  return sum;
}
function mapMobileNetLabel(label) {
  const text = label.toLowerCase();
  if (/tabby|tiger cat|persian cat|siamese cat|egyptian cat|house cat|cat\b/.test(text)) return 'cat';
  if (/golden retriever|labrador|german shepherd|pomeranian|pug|beagle|terrier|husky|rottweiler|collie|chihuahua|spaniel|dalmatian|boxer|bulldog|wolfhound|dog\b/.test(text)) return 'dog';
  if (/rooster|chicken|hen\b|cock\b|gamecock/.test(text)) return 'chicken';
  if (/drake|duck\b|mallard/.test(text)) return 'duck';
  return null;
}
function isLikelyOther(label) { return /goldfish|tench|carp|eel|shark|stingray|guppy|lionfish|sea snake|turtle|rabbit|hamster|squirrel|frog|toad|lizard|snake|butterfly|parrot|peacock/.test(label.toLowerCase()); }
function softmaxScores(raw) {
  const max = Math.max(...Object.values(raw));
  const exps = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Math.exp((v - max) * 9)]));
  const total = Object.values(exps).reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(Object.entries(exps).map(([k, v]) => [k, Math.round(v / total * 100)]));
}
async function classifyImageElement(img) {
  if (!aiModel || !referenceVectors.length) throw new Error('Mô hình hoặc ảnh mẫu chưa sẵn sàng.');
  const [predictions, queryVector] = await Promise.all([aiModel.classify(img, 10), embeddingFromImage(img)]);
  const nearest = referenceVectors.map(sample => ({ label: sample.label, sim: cosine(queryVector, sample.vector), caption: sample.caption })).sort((a, b) => b.sim - a.sim);
  const knnRaw = Object.fromEntries(CLASSES.map(c => [c.id, 0]));
  nearest.slice(0, 5).forEach((item, index) => { knnRaw[item.label] += Math.max(0.01, item.sim) * (1 / (index + 1)); });
  const knnSum = Object.values(knnRaw).reduce((a, b) => a + b, 0) || 1;
  const knnScores = Object.fromEntries(Object.entries(knnRaw).map(([k, v]) => [k, v / knnSum]));
  const imagenetRaw = Object.fromEntries(CLASSES.map(c => [c.id, 0]));
  let otherEvidence = 0;
  predictions.forEach(p => {
    const mapped = mapMobileNetLabel(p.className);
    if (mapped) imagenetRaw[mapped] += p.probability;
    else if (isLikelyOther(p.className)) otherEvidence += p.probability;
  });
  const mappedMass = Object.values(imagenetRaw).reduce((a, b) => a + b, 0);
  let scores;
  if (mappedMass > 0.08) {
    const normalizedMobile = Object.fromEntries(Object.entries(imagenetRaw).map(([k, v]) => [k, v / mappedMass]));
    const mix = Object.fromEntries(CLASSES.map(c => [c.id, 0.58 * knnScores[c.id] + 0.42 * normalizedMobile[c.id]]));
    scores = softmaxScores(mix);
  } else scores = Object.fromEntries(Object.entries(knnScores).map(([k, v]) => [k, Math.round(v * 100)]));
  const best = CLASSES.map(c => ({ id: c.id, value: scores[c.id] })).sort((a, b) => b.value - a.value)[0];
  const bestSimilarity = nearest[0]?.sim ?? 0;
  const unknown = (otherEvidence > 0.22 && bestSimilarity < 0.77) || (bestSimilarity < 0.48 && (!mappedMass || mappedMass < 0.15));
  const confidence = Math.max(0, Math.min(99, Math.round(bestSimilarity * 100)));
  return {
    unknown,
    label: best.id,
    scores,
    confidence,
    reason: unknown ? 'Hình ảnh có thể không thuộc bốn nhóm chó, mèo, gà, vịt hoặc AI chưa đủ thông tin để kết luận.' : `Mình đã so sánh ảnh mới với ${referenceVectors.length} ảnh mẫu và các đặc điểm hình ảnh đã học.`,
    modelPredictions: predictions.slice(0, 5),
    nearestReference: nearest[0]
  };
}

async function classifySelectedImage() {
  if (!selectedImage || !modelReady) return;
  const button = document.getElementById('scanImage');
  button.disabled = true; button.textContent = '🔎 BUDDY ĐANG QUAN SÁT…';
  const area = document.getElementById('resultArea');
  area.innerHTML = `<div class="scanning"><div class="scan-orbit">🤖</div><b>AI Buddy đang quan sát…</b><small>Đang so sánh hình ảnh với các mẫu đã học</small><div class="scan-line"></div></div>`;
  try {
    const img = await loadImageElement(selectedImage.src);
    lastResult = await classifyImageElement(img);
    area.innerHTML = renderPredictionResult(lastResult);
    attachResultButton();
  } catch (error) {
    area.innerHTML = `<div class="result-empty error-empty"><div class="result-orbit">😕</div><b>Chưa quét được ảnh</b><p>${escapeHtml(error.message || 'Hãy thử lại nhé.')}</p></div>`;
  } finally {
    const scan = document.getElementById('scanImage');
    if (scan) { scan.disabled = !selectedImage || !modelReady; scan.textContent = '✨ QUÉT HÌNH ẢNH'; }
  }
}

async function prepareTrainingUpload(file) {
  if (!file) return;
  if (!modelReady) { alert('AI Buddy đang tải mô hình. Bạn hãy thử lại sau khi trạng thái báo AI đã sẵn sàng nhé.'); return; }
  if (customSamples.length >= 24) { alert('Bạn đã thêm tối đa 24 ảnh mẫu bổ sung.'); return; }
  const raw = await fileToDataUrl(file);
  const img = await loadImageElement(raw);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 400 / Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.round(img.naturalWidth * scale); canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  trainingUploadData = canvas.toDataURL('image/jpeg', 0.78);
  modalRoot.innerHTML = `<div class="modal-backdrop"><section class="train-modal"><div class="modal-title"><b>Thêm ảnh để AI học thêm</b><button class="icon-close" id="closeTrain">×</button></div><img class="train-preview" src="${trainingUploadData}" alt="Ảnh mẫu mới"/><p>Ảnh này thuộc nhóm nào?</p><div class="label-pick-grid">${CLASSES.map(c => `<button class="label-pick ${c.color}" data-label="${c.id}">${c.emoji} ${c.name}</button>`).join('')}</div><small>Ảnh và nhãn sẽ lưu trên thiết bị này. Không tự gửi lên máy chủ.</small></section></div>`;
  document.getElementById('closeTrain').addEventListener('click', () => { modalRoot.innerHTML = ''; trainingUploadData = null; });
  modalRoot.querySelectorAll('[data-label]').forEach(button => button.addEventListener('click', async () => {
    const label = button.dataset.label;
    button.disabled = true; button.textContent = 'Đang học…';
    try {
      const element = await loadImageElement(trainingUploadData);
      const vector = await embeddingFromImage(element);
      const custom = { id: `extra-${Date.now()}`, label, src: trainingUploadData, caption: `Ảnh bổ sung – ${className(label)}`, vector };
      customSamples.push({ id: custom.id, label, src: trainingUploadData, caption: custom.caption });
      saveCustomSamples();
      referenceVectors.push(custom);
      sampleCounts[label] = (sampleCounts[label] || 0) + 1;
      modalRoot.innerHTML = '';
      renderClassifier();
      alert(`Đã thêm ảnh vào nhóm ${className(label)}. AI Buddy đã cập nhật thư viện ảnh mẫu!`);
    } catch (error) { alert('Chưa thêm được ảnh mẫu: ' + error.message); button.disabled = false; }
  }));
}

async function initializeAI() {
  updateModelPill();
  const start = Date.now();
  while ((!window.tf || !window.mobilenet) && Date.now() - start < 15000) await new Promise(r => setTimeout(r, 250));
  if (!window.tf || !window.mobilenet) {
    modelError = 'Không tải được thư viện AI từ CDN. Hãy kiểm tra kết nối Internet.'; updateModelPill();
    if (currentView === 'classifier') renderClassifier(); return;
  }
  try {
    await window.tf.ready();
    aiModel = await window.mobilenet.load({ version: 2, alpha: 1.0 });
    referenceVectors = [];
    for (const sample of TRAINING_SAMPLES) {
      const img = await loadImageElement(sample.src);
      const vector = await embeddingFromImage(img);
      referenceVectors.push({ ...sample, vector });
    }
    for (const sample of customSamples) {
      try {
        const img = await loadImageElement(sample.src);
        const vector = await embeddingFromImage(img);
        referenceVectors.push({ ...sample, vector });
      } catch { /* skip corrupted local sample */ }
    }
    modelReady = true; modelError = '';
    updateModelPill();
    if (currentView === 'classifier') renderClassifier();
  } catch (error) {
    console.error(error);
    modelError = 'Mô hình AI chưa tải được. Hãy kiểm tra kết nối và tải lại trang.';
    updateModelPill();
    if (currentView === 'classifier') renderClassifier();
  }
}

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
  root.innerHTML = `<section class="final-screen panel"><div class="confetti">✨ ⭐ 🎉 🌟 ✨</div><div class="final-trophy">🏆</div><div class="eyebrow">HÀNH TRÌNH ĐÃ HOÀN THÀNH • TOÀN ĐẤU TRƯỜNG ${total}/10 ĐIỂM</div><h1>CHÚC MỪNG CÁC CHIẾN BINH AI!</h1><p>Chúng mình đã cùng dự đoán và kiểm tra kết quả của máy.</p><div class="winner-card"><small>NHÓM DẪN ĐẦU THEO TỶ LỆ ĐIỂM</small><h2>${escapeHtml(winner.name)}</h2><b>${winner.points}/${winner.maxPoints} điểm</b><span>${award}</span></div><div class="final-score-list">${sorted.map((s, i) => `<div class="scoreboard-row"><span>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '⭐'}</span><b>${escapeHtml(s.name)}</b><small>${s.played} lượt</small><strong>${s.points}/${s.maxPoints}</strong></div>`).join('')}</div><div class="final-message">🤖 AI có thể giúp chúng ta phân loại hình ảnh, nhưng con người cần quan sát và kiểm tra kết quả của máy nhé!</div><div class="final-actions"><button class="big-button" id="playAgain">CHƠI LẠI ↻</button><button class="outline-button" id="backClassifier">MÁY NHẬN DIỆN</button></div></section>`;
  document.getElementById('playAgain').addEventListener('click', () => { game = freshGame(); renderGameSetup(); });
  document.getElementById('backClassifier').addEventListener('click', () => setView('classifier'));
}

function renderGuide() {
  root.innerHTML = `<section class="guide-layout"><div class="page-heading"><div><div class="eyebrow">HƯỚNG DẪN SỬ DỤNG</div><h1>AI Buddy học như thế nào? 🤖</h1><p>Ứng dụng có hai phần: thử nhận diện ảnh và chơi Đấu trường AI.</p></div></div><div class="guide-grid"><article class="panel guide-card"><div class="guide-icon">📷</div><h2>Máy nhận diện</h2><p>Chụp ảnh bằng camera hoặc tải ảnh từ thiết bị. Mô hình sẽ so sánh ảnh với thư viện tham chiếu và dự đoán chó, mèo, gà hoặc vịt.</p></article><article class="panel guide-card"><div class="guide-icon">🧩</div><h2>Đấu trường AI</h2><p>Mỗi thử thách có hai điểm: một điểm khi dự đoán đúng máy sẽ trả lời gì; một điểm khi đánh giá đúng máy phân loại đúng hay sai.</p></article><article class="panel guide-card"><div class="guide-icon">📚</div><h2>Bộ ảnh mẫu SGK</h2><p>12 ảnh từ hình bạn gửi đã được tách và gắn nhãn: 3 chó, 3 mèo, 3 gà, 3 vịt. Bạn có thể bổ sung ảnh mẫu để tăng độ đa dạng.</p></article><article class="panel guide-card"><div class="guide-icon">🛡️</div><h2>Giới hạn cần biết</h2><p>Đây là bộ nhận diện thử nghiệm kiểu few-shot: MobileNet pretrained kết hợp so sánh ảnh mẫu. 12 ảnh chưa đủ để bảo đảm nhận diện chính xác mọi ảnh mới. Cần bổ sung nhiều ảnh đa dạng và kiểm thử.</p></article></div><div class="guide-callout"><b>Thông điệp học tập:</b> AI có thể mắc lỗi. Hãy quan sát hình ảnh thật và kiểm tra kết quả máy thay vì tin ngay vào mọi câu trả lời.</div></section>`;
}

// Initial render, then load the browser-based vision model and prepare the 12 SGK reference images.
renderClassifier();
initializeAI();
