/**
 * ==========================================================
 * ULTIMATE PREMIUM EXAM PLATFORM - PEAK ARGOS SEQUENTIAL ENGINE
 * ==========================================================
 */

const CONFIG = {
    examDurationMinutes: 60,
    maxOptions: 4,
    historyLimit: 50,
    warningThresholds: {
        danger: 60,
        warning: 300
    }
};

const AppState = {
    rawJsonData: null,
    sections: [],
    allQuestions: [],
    validQuestions: [],
    
    selectedSectionId: "all",
    requestedCount: 30,
    testQuestions: [],
    currentIndex: 0,
    answers: new Map(),
    marked: new Map(),
    questionTimes: new Map(),
    currentQuestionEnterTime: null,
    
    examEndTime: null,
    timerInterval: null,
    startedAt: null,
    finishedAt: null,
    warnings: 0,
    tabSwitchCount: 0,
    theme: "light",
    isFinishing: false
};

const DOM = {};

document.addEventListener("DOMContentLoaded", () => {
    cacheDomElements();
    initTheme();
    setupEventListeners();
    loadQuestionsData();
});

function cacheDomElements() {
    DOM.loadingScreen = document.getElementById("loading-screen");
    DOM.errorScreen = document.getElementById("error-screen");
    DOM.errorDetails = document.getElementById("error-details");
    DOM.retryBtn = document.getElementById("retry-btn");
    DOM.toastContainer = document.getElementById("toast-container");
    
    DOM.views = {
        start: document.getElementById("view-start"),
        exam: document.getElementById("view-exam"),
        result: document.getElementById("view-result"),
        analysis: document.getElementById("view-analysis"),
        history: document.getElementById("view-history")
    };
    
    DOM.themeToggleBtn = document.getElementById("theme-toggle-btn");
    DOM.historyViewBtn = document.getElementById("history-view-btn");
    DOM.heroTotalQuestions = document.getElementById("hero-total-questions");
    DOM.heroTotalSections = document.getElementById("hero-total-sections");
    DOM.sectionSelect = document.getElementById("section-select");
    DOM.testCountInput = document.getElementById("test-count-input");
    DOM.maxLimitHint = document.getElementById("max-limit-hint");
    DOM.sumSection = document.getElementById("sum-section");
    DOM.sumCount = document.getElementById("sum-count");
    DOM.startExamBtn = document.getElementById("start-exam-btn");
    DOM.presetBtns = document.querySelectorAll(".preset-btn");
    
    DOM.sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
    DOM.sidebarCloseBtn = document.getElementById("sidebar-close-btn");
    DOM.sidebarBackdrop = document.getElementById("sidebar-backdrop");
    DOM.examSidebar = document.getElementById("exam-sidebar");
    DOM.examProgressText = document.getElementById("exam-progress-text");
    DOM.examPercentageText = document.getElementById("exam-percentage-text");
    DOM.examProgressFill = document.getElementById("exam-progress-fill");
    DOM.examTimer = document.getElementById("exam-timer");
    DOM.timerText = document.getElementById("timer-text");
    DOM.fullscreenBtn = document.getElementById("fullscreen-btn");
    DOM.exitExamBtn = document.getElementById("exit-exam-btn");
    DOM.countAnswered = document.getElementById("count-answered");
    DOM.countUnanswered = document.getElementById("count-unanswered");
    DOM.countMarked = document.getElementById("count-marked");
    DOM.sidebarQuestionGrid = document.getElementById("sidebar-question-grid");
    
    DOM.qSectionBadge = document.getElementById("q-section-badge");
    DOM.qNumberBadge = document.getElementById("q-number-badge");
    DOM.markQuestionBtn = document.getElementById("mark-question-btn");
    DOM.qImageContainer = document.getElementById("q-image-container");
    DOM.qText = document.getElementById("q-text");
    DOM.qOptionsList = document.getElementById("q-options-list");
    DOM.clearAnswerBtn = document.getElementById("clear-answer-btn");
    DOM.prevQuestionBtn = document.getElementById("prev-question-btn");
    DOM.nextQuestionBtn = document.getElementById("next-question-btn");
    
    DOM.resPercentageNum = document.getElementById("res-percentage-num");
    DOM.resultRingFill = document.getElementById("result-ring-fill");
    DOM.resPerformanceTitle = document.getElementById("res-performance-title");
    DOM.resPerformanceDesc = document.getElementById("res-performance-desc");
    DOM.resTimeSpent = document.getElementById("res-time-spent");
    DOM.resTotalQ = document.getElementById("res-total-q");
    DOM.resCorrectQ = document.getElementById("res-correct-q");
    DOM.resWrongQ = document.getElementById("res-wrong-q");
    DOM.resUnansweredQ = document.getElementById("res-unanswered-q");
    DOM.sectionBreakdownList = document.getElementById("section-breakdown-list");
    DOM.gotoAnalysisBtn = document.getElementById("goto-analysis-btn");
    DOM.retakeExamBtn = document.getElementById("retake-exam-btn");
    DOM.gotoHomeBtn = document.getElementById("goto-home-btn");
    
    DOM.analysisBackBtn = document.getElementById("analysis-back-btn");
    DOM.analysisSearchInput = document.getElementById("analysis-search-input");
    DOM.filterTabs = document.querySelectorAll(".filter-tab");
    DOM.printAnalysisBtn = document.getElementById("print-analysis-btn");
    DOM.analysisQuestionsList = document.getElementById("analysis-questions-list");
    
    DOM.historyBackBtn = document.getElementById("history-back-btn");
    DOM.clearHistoryBtn = document.getElementById("clear-history-btn");
    DOM.historyContentArea = document.getElementById("history-content-area");
    
    DOM.modalOverlay = document.getElementById("modal-overlay");
    DOM.confirmModal = document.getElementById("confirm-modal");
    DOM.modalTitle = document.getElementById("modal-title");
    DOM.modalDesc = document.getElementById("modal-desc");
    DOM.modalCancelBtn = document.getElementById("modal-cancel-btn");
    DOM.modalConfirmBtn = document.getElementById("modal-confirm-btn");
    
    DOM.imageZoomModal = document.getElementById("image-zoom-modal");
    DOM.imageModalClose = document.getElementById("image-modal-close");
    DOM.zoomedImageEl = document.getElementById("zoomed-image-el");
}

async function loadQuestionsData() {
    showLoading(true);
    try {
        const response = await fetch("data/savollar.json");
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        AppState.rawJsonData = data;
        normalizeData(data);
        showLoading(false);
        renderStartScreen();
    } catch (err) {
        console.warn("Fetch failed, using fallback dataset:", err);
        const fallbackData = {
            "sections": [
                {
                    "sectionId": "davlat-tili",
                    "sectionName": "Davlat tili",
                    "questions": Array.from({length: 15}, (_, i) => ({
                        id: `dt_${i+1}`,
                        question: `Davlat tili bo'yicha ${i+1}-savol matni shu yerda yoziladi.`,
                        options: [
                            { id: "A", "text": "To'g'ri javob varianti A" },
                            { id: "B", "text": "Noto'g'ri variant B" },
                            { id: "C", "text": "Noto'g'ri variant C" },
                            { id: "D", "text": "Noto'g'ri variant D" }
                        ],
                        correctAnswer: "A",
                        explanation: "Bu savol uchun rasmiy qonuniy izoh."
                    }))
                },
                {
                    "sectionId": "qonunchilik",
                    "sectionName": "Milliy qonunchilik",
                    "questions": Array.from({length: 15}, (_, i) => ({
                        id: `qn_${i+1}`,
                        question: `Milliy qonunchilik bo'yicha ${i+1}-savol matni shu yerda yoziladi.`,
                        options: [
                            { id: "A", "text": "Noto'g'ri variant A" },
                            { id: "B", "text": "To'g'ri javob varianti B" },
                            { id: "C", "text": "Noto'g'ri variant C" },
                            { id: "D", "text": "Noto'g'ri variant D" }
                        ],
                        correctAnswer: "B",
                        explanation: "Konstitutsiya moddasiga ko'ra asoslangan."
                    }))
                },
                {
                    "sectionId": "akt",
                    "sectionName": "Axborot texnologiyalari (AKT)",
                    "questions": Array.from({length: 15}, (_, i) => ({
                        id: `akt_${i+1}`,
                        question: `AKT bo'yicha ${i+1}-savol matni shu yerda yoziladi.`,
                        options: [
                            { id: "A", "text": "Noto'g'ri variant A" },
                            { id: "B", "text": "Noto'g'ri variant B" },
                            { id: "C", "text": "To'g'ri javob varianti C" },
                            { id: "D", "text": "Noto'g'ri variant D" }
                        ],
                        correctAnswer: "C",
                        explanation: "AKT bo'yicha standart tushuncha."
                    }))
                }
            ]
        };
        AppState.rawJsonData = fallbackData;
        normalizeData(fallbackData);
        showLoading(false);
        renderStartScreen();
        showToast("Zaxira ma'lumotlar bazasi yuklandi", "warning");
    }
}

function normalizeData(data) {
    AppState.sections = [];
    AppState.allQuestions = [];
    AppState.validQuestions = [];

    let rawSections = [];
    if (data && Array.isArray(data.sections)) {
        rawSections = data.sections;
    } else if (Array.isArray(data)) {
        rawSections = [{ sectionId: "general", sectionName: "Umumiy bo‘lim", questions: data }];
    } else if (data && typeof data === "object") {
        rawSections = [{ sectionId: "general", sectionName: "Asosiy bo‘lim", questions: data.questions || [] }];
    }

    let globalIndex = 0;
    rawSections.forEach((sec, secIdx) => {
        const sectionId = sec.sectionId || sec.id || `sec_${secIdx}`;
        const sectionName = sec.sectionName || sec.name || sec.title || `Bo‘lim ${secIdx + 1}`;
        const rawQs = sec.questions || sec.items || [];

        const normalizedSecQuestions = [];
        rawQs.forEach((q) => {
            const normalized = normalizeQuestion(q, sectionId, sectionName, globalIndex++);
            if (normalized) {
                normalizedSecQuestions.push(normalized);
                AppState.allQuestions.push(normalized);
                AppState.validQuestions.push(normalized);
            }
        });

        AppState.sections.push({ sectionId, sectionName, questions: normalizedSecQuestions });
    });
}

function normalizeQuestion(q, sectionId, sectionName, originalIndex) {
    if (!q) return null;
    const id = q.id || q.questionId || `q_${originalIndex}`;
    const questionText = q.question || q.questionText || q.text;
    if (!questionText) return null;

    let rawOptions = q.options || q.variants || q.answers;
    let normalizedOptions = [];

    if (Array.isArray(rawOptions)) {
        normalizedOptions = rawOptions.map((opt, idx) => {
            if (typeof opt === "object" && opt !== null) {
                return {
                    id: String(opt.id || opt.key || String.fromCharCode(65 + idx)).toUpperCase(),
                    text: opt.text || opt.value || String(opt)
                };
            } else {
                return { id: String.fromCharCode(65 + idx), text: String(opt) };
            }
        });
    } else if (rawOptions && typeof rawOptions === "object") {
        normalizedOptions = Object.keys(rawOptions).map(key => ({
            id: String(key).toUpperCase(),
            text: String(rawOptions[key])
        }));
    }

    if (normalizedOptions.length < 2) return null;

    let correctAnswer = q.correctAnswer ?? q.correct ?? q.answer ?? q.rightOption;
    if (correctAnswer === undefined || correctAnswer === null) return null;

    if (typeof correctAnswer === "number" && correctAnswer >= 0 && correctAnswer < normalizedOptions.length) {
        correctAnswer = normalizedOptions[correctAnswer].id;
    } else {
        correctAnswer = String(correctAnswer).trim().toUpperCase();
    }

    const explanation = q.explanation || q.desc || q.details || "";
    const image = q.image || q.imageUrl || q.img || null;

    return { id, sectionId, sectionName, questionText, options: normalizedOptions, correctAnswer, explanation, image, originalIndex };
}

function showView(viewName) {
    Object.keys(DOM.views).forEach(key => DOM.views[key].classList.remove("active"));
    if (DOM.views[viewName]) {
        DOM.views[viewName].classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function showLoading(show) {
    if (show) DOM.loadingScreen.classList.remove("hidden");
    else DOM.loadingScreen.classList.add("hidden");
}

function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    let icon = "fa-circle-check";
    if (type === "error") icon = "fa-circle-xmark";
    if (type === "warning") icon = "fa-triangle-exclamation";
    
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    DOM.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 2800);
}

function renderStartScreen() {
    DOM.heroTotalQuestions.textContent = AppState.validQuestions.length;
    DOM.heroTotalSections.textContent = AppState.sections.length;

    DOM.sectionSelect.innerHTML = `<option value="all">Barcha bo‘limlar (Ketma-ket tartibda)</option>`;
    AppState.sections.forEach(sec => {
        const count = sec.questions.length;
        if (count > 0) {
            const opt = document.createElement("option");
            opt.value = sec.sectionId;
            opt.textContent = `${sec.sectionName} (${count} ta savol)`;
            DOM.sectionSelect.appendChild(opt);
        }
    });

    updateMaxLimit();
    updateConfigSummary();
    showView("start");
}

function getMaxAvailableCount() {
    if (AppState.selectedSectionId === "all") return AppState.validQuestions.length;
    const sec = AppState.sections.find(s => s.sectionId === AppState.selectedSectionId);
    return sec ? sec.questions.length : 0;
}

function updateMaxLimit() {
    const max = getMaxAvailableCount();
    DOM.maxLimitHint.textContent = `Maksimal: ${max}`;
    DOM.testCountInput.max = max;
    let val = parseInt(DOM.testCountInput.value);
    if (isNaN(val) || val < 1) val = 1;
    if (val > max) val = max;
    DOM.testCountInput.value = val;
    AppState.requestedCount = val;
}

function updateConfigSummary() {
    let secName = "Barcha bo‘limlar";
    if (AppState.selectedSectionId !== "all") {
        const sec = AppState.sections.find(s => s.sectionId === AppState.selectedSectionId);
        if (sec) secName = sec.sectionName;
    }
    DOM.sumSection.textContent = secName;
    DOM.sumCount.textContent = `${AppState.requestedCount} ta`;
}

function fisherYatesShuffle(array) {
    let arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function shuffleQuestionOptions(q) {
    const shuffledOpts = fisherYatesShuffle(q.options);
    const oldCorrectOpt = q.options.find(o => o.id === q.correctAnswer);
    let newCorrectId = q.correctAnswer;
    const remappedOptions = shuffledOpts.map((opt, idx) => {
        const newId = String.fromCharCode(65 + idx);
        if (oldCorrectOpt && opt.id === oldCorrectOpt.id) newCorrectId = newId;
        return { id: newId, text: opt.text };
    });
    return { ...q, options: remappedOptions, correctAnswer: newCorrectId };
}

/**
 * ARGOS STANDARD BALANCED SEQUENTIAL ALLOCATION
 * Divides requested count evenly across sections (e.g. 30 total -> 10, 10, 10)
 * keeping strict section order: Section 1 -> Section 2 -> Section 3.
 */
function prepareTestQuestions() {
    const requested = AppState.requestedCount;
    let pool = [];

    if (AppState.selectedSectionId === "all") {
        const activeSections = AppState.sections.filter(s => s.questions.length > 0);
        if (activeSections.length === 0) return [];

        let baseQuota = Math.floor(requested / activeSections.length);
        let remainder = requested % activeSections.length;

        let sectionQuotas = activeSections.map((sec, idx) => {
            let quota = baseQuota + (idx < remainder ? 1 : 0);
            return {
                sec,
                take: Math.min(quota, sec.questions.length)
            };
        });

        // Collect sequentially section by section
        sectionQuotas.forEach(item => {
            // Pick random questions from this section to keep variety within the block
            let shuffledSecQs = fisherYatesShuffle(item.sec.questions);
            let picked = shuffledSecQs.slice(0, item.take);
            pool.push(...picked);
        });

        // If pool is still less due to capacity limits, fill from remaining
        if (pool.length < requested) {
            let existingIds = new Set(pool.map(q => q.id));
            for (const sec of activeSections) {
                if (pool.length >= requested) break;
                for (const q of sec.questions) {
                    if (pool.length >= requested) break;
                    if (!existingIds.has(q.id)) {
                        pool.push(q);
                        existingIds.add(q.id);
                    }
                }
            }
        }
    } else {
        const sec = AppState.sections.find(s => s.sectionId === AppState.selectedSectionId);
        if (sec) {
            let shuffledSecQs = fisherYatesShuffle(sec.questions);
            pool = shuffledSecQs.slice(0, requested);
        }
    }

    return pool.map(q => shuffleQuestionOptions(q));
}

function startExamSession() {
    const max = getMaxAvailableCount();
    if (isNaN(AppState.requestedCount) || AppState.requestedCount < 1 || AppState.requestedCount > max) {
        showToast(`Iltimos, 1 dan ${max} gacha to‘g‘ri son kiriting.`, "error");
        return;
    }

    AppState.testQuestions = prepareTestQuestions();
    if (AppState.testQuestions.length === 0) {
        showToast("Tanlangan bo‘limda savollar topilmadi.", "error");
        return;
    }

    AppState.currentIndex = 0;
    AppState.answers.clear();
    AppState.marked.clear();
    AppState.questionTimes.clear();
    AppState.warnings = 0;
    AppState.tabSwitchCount = 0;
    AppState.isFinishing = false;
    AppState.startedAt = Date.now();
    AppState.examEndTime = Date.now() + (CONFIG.examDurationMinutes * 60 * 1000);
    AppState.currentQuestionEnterTime = Date.now();

    renderExamSidebarGrid();
    renderCurrentQuestion();
    startTimer();
    showView("exam");
    showToast("Imtihon boshlandi. Omad!", "success");
}

function startTimer() {
    if (AppState.timerInterval) clearInterval(AppState.timerInterval);
    AppState.timerInterval = setInterval(() => {
        const remainingMs = AppState.examEndTime - Date.now();
        if (remainingMs <= 0) {
            clearInterval(AppState.timerInterval);
            DOM.timerText.textContent = "00:00:00";
            handleTimeExpired();
            return;
        }
        const totalSeconds = Math.floor(remainingMs / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        DOM.timerText.textContent = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        if (totalSeconds <= CONFIG.warningThresholds.danger) DOM.examTimer.classList.add("warning");
        else DOM.examTimer.classList.remove("warning");
    }, 1000);
}

function handleTimeExpired() {
    if (AppState.isFinishing) return;
    showToast("Vaqt tugadi! Imtihon avtomatik yakunlandi.", "warning");
    finishExam();
}

function recordCurrentQuestionTime() {
    if (!AppState.currentQuestionEnterTime) return;
    const q = AppState.testQuestions[AppState.currentIndex];
    if (!q) return;
    const spent = Date.now() - AppState.currentQuestionEnterTime;
    AppState.questionTimes.set(q.id, (AppState.questionTimes.get(q.id) || 0) + spent);
    AppState.currentQuestionEnterTime = Date.now();
}

function renderCurrentQuestion() {
    recordCurrentQuestionTime();
    
    const total = AppState.testQuestions.length;
    const idx = AppState.currentIndex;
    const q = AppState.testQuestions[idx];

    DOM.examProgressText.textContent = `Savol ${idx + 1} / ${total}`;
    const pct = Math.round(((idx + 1) / total) * 100);
    DOM.examPercentageText.textContent = `(${pct}%)`;
    DOM.examProgressFill.style.width = `${pct}%`;

    DOM.qSectionBadge.textContent = q.sectionName.toUpperCase();
    DOM.qNumberBadge.textContent = `${idx + 1}-SAVOL`;
    DOM.qText.textContent = q.questionText;

    if (q.image) {
        DOM.qImageContainer.innerHTML = `<img src="${q.image}" alt="Question Image" onclick="openImageZoom('${q.image}')">`;
        DOM.qImageContainer.classList.remove("hidden");
    } else {
        DOM.qImageContainer.innerHTML = "";
        DOM.qImageContainer.classList.add("hidden");
    }

    const isMarked = AppState.marked.get(q.id) === true;
    DOM.markQuestionBtn.innerHTML = isMarked ? `<i class="fa-solid fa-bookmark text-danger"></i> Belgilangan` : `<i class="fa-regular fa-bookmark"></i> Belgilash`;
    if (isMarked) DOM.markQuestionBtn.classList.add("btn-primary");
    else DOM.markQuestionBtn.classList.remove("btn-primary");

    DOM.qOptionsList.innerHTML = "";
    const selectedAns = AppState.answers.get(q.id);

    q.options.forEach(opt => {
        const isSelected = selectedAns === opt.id;
        const optCard = document.createElement("div");
        optCard.className = `option-card ${isSelected ? "selected" : ""}`;
        optCard.innerHTML = `
            <div class="option-letter">${opt.id}</div>
            <div class="option-text">${opt.text}</div>
        `;
        optCard.onclick = () => selectAnswer(opt.id);
        DOM.qOptionsList.appendChild(optCard);
    });

    DOM.prevQuestionBtn.disabled = idx === 0;
    DOM.prevQuestionBtn.style.opacity = idx === 0 ? "0.5" : "1";

    if (idx === total - 1) {
        DOM.nextQuestionBtn.innerHTML = `Testni yakunlash <i class="fa-solid fa-check"></i>`;
    } else {
        DOM.nextQuestionBtn.innerHTML = `Keyingi <i class="fa-solid fa-arrow-right"></i>`;
    }

    renderExamSidebarGrid();
    updateSidebarCounts();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function selectAnswer(optionId) {
    const q = AppState.testQuestions[AppState.currentIndex];
    AppState.answers.set(q.id, optionId);
    renderCurrentQuestion();
}

function clearAnswer() {
    const q = AppState.testQuestions[AppState.currentIndex];
    if (AppState.answers.has(q.id)) {
        AppState.answers.delete(q.id);
        renderCurrentQuestion();
        showToast("Javob tozalandi.", "info");
    }
}

function toggleMarkQuestion() {
    const q = AppState.testQuestions[AppState.currentIndex];
    const currentMark = AppState.marked.get(q.id) === true;
    if (currentMark) {
        AppState.marked.set(q.id, false);
        showToast("Belgi olib tashlandi.", "info");
    } else {
        AppState.marked.set(q.id, true);
        showToast("Savol belgilandi.", "warning");
    }
    renderCurrentQuestion();
}

function goToQuestion(index) {
    if (index >= 0 && index < AppState.testQuestions.length) {
        AppState.currentIndex = index;
        renderCurrentQuestion();
        if (window.innerWidth <= 1024) toggleSidebar(false);
    }
}

function nextQuestion() {
    if (AppState.currentIndex < AppState.testQuestions.length - 1) {
        AppState.currentIndex++;
        renderCurrentQuestion();
    } else {
        confirmFinishExam();
    }
}

function prevQuestion() {
    if (AppState.currentIndex > 0) {
        AppState.currentIndex--;
        renderCurrentQuestion();
    }
}

/* ARGOS STYLE: Group test questions by section name in sidebar */
function renderExamSidebarGrid() {
    DOM.sidebarQuestionGrid.innerHTML = "";
    
    const groups = {};
    AppState.testQuestions.forEach((q, idx) => {
        const secName = q.sectionName || "Bo‘lim";
        if (!groups[secName]) groups[secName] = [];
        groups[secName].push({ q, globalIdx: idx });
    });

    Object.keys(groups).forEach(secName => {
        const groupEl = document.createElement("div");
        groupEl.className = "sidebar-section-group";

        const titleEl = document.createElement("div");
        titleEl.className = "sidebar-section-title";
        titleEl.textContent = secName;
        groupEl.appendChild(titleEl);

        const subgrid = document.createElement("div");
        subgrid.className = "sidebar-subgrid";

        groups[secName].forEach(item => {
            const { q, globalIdx } = item;
            const btn = document.createElement("button");
            btn.className = `q-nav-btn`;
            btn.textContent = globalIdx + 1;

            if (globalIdx === AppState.currentIndex) btn.classList.add("current");
            if (AppState.answers.has(q.id)) btn.classList.add("answered");
            if (AppState.marked.get(q.id) === true) btn.classList.add("marked");

            btn.onclick = () => goToQuestion(globalIdx);
            subgrid.appendChild(btn);
        });

        groupEl.appendChild(subgrid);
        DOM.sidebarQuestionGrid.appendChild(groupEl);
    });
}

function updateSidebarCounts() {
    const total = AppState.testQuestions.length;
    const answered = AppState.answers.size;
    const unanswered = total - answered;
    let markedCount = 0;
    AppState.marked.forEach((val) => { if (val === true) markedCount++; });

    DOM.countAnswered.textContent = answered;
    DOM.countUnanswered.textContent = unanswered;
    DOM.countMarked.textContent = markedCount;
}

function toggleSidebar(forceOpen) {
    if (typeof forceOpen === "boolean") {
        if (forceOpen) DOM.examSidebar.classList.add("open");
        else DOM.examSidebar.classList.remove("open");
    } else {
        DOM.examSidebar.classList.toggle("open");
    }
}

function confirmFinishExam() {
    const total = AppState.testQuestions.length;
    const answered = AppState.answers.size;
    const unanswered = total - answered;

    DOM.modalTitle.textContent = "Testni yakunlash";
    DOM.modalDesc.innerHTML = `Jami savollar: <strong>${total}</strong><br>Javob berilgan: <strong>${answered}</strong><br>Javobsiz: <strong class="text-danger">${unanswered}</strong><br><br>Haqiqatan ham testni yakunlamoqchimisiz?`;
    
    DOM.modalCancelBtn.onclick = closeModal;
    DOM.modalConfirmBtn.onclick = () => { closeModal(); finishExam(); };
    openModal();
}

function finishExam() {
    if (AppState.isFinishing) return;
    AppState.isFinishing = true;
    recordCurrentQuestionTime();
    if (AppState.timerInterval) clearInterval(AppState.timerInterval);

    AppState.finishedAt = Date.now();
    const timeSpentMs = AppState.finishedAt - AppState.startedAt;

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    AppState.testQuestions.forEach(q => {
        const userAns = AppState.answers.get(q.id);
        if (!userAns) unanswered++;
        else if (userAns === q.correctAnswer) correct++;
        else wrong++;
    });

    const total = AppState.testQuestions.length;
    const percentage = Math.round((correct / total) * 1000) / 10;

    const resultData = {
        id: `res_${Date.now()}`,
        timestamp: Date.now(),
        dateFormatted: new Date().toLocaleString(),
        sectionName: AppState.selectedSectionId === "all" ? "Barcha bo‘limlar" : (AppState.sections.find(s => s.sectionId === AppState.selectedSectionId)?.sectionName || "Bo‘lim"),
        total, correct, wrong, unanswered, percentage,
        timeSpentMs,
        timeSpentFormatted: formatDuration(timeSpentMs),
        warnings: AppState.warnings
    };

    saveHistory(resultData);
    renderResultView(resultData);
    showView("result");
}

function renderResultView(res) {
    DOM.resPercentageNum.textContent = `${res.percentage}%`;
    const circumference = 2 * Math.PI * 55;
    const offset = circumference - (res.percentage / 100) * circumference;
    DOM.resultRingFill.style.strokeDashoffset = offset;

    let perfTitle = "Ko‘proq mashq qilish tavsiya etiladi";
    let perfDesc = "Bilimlaringizni mustahkamlash uchun qayta urinib ko‘ring.";
    if (res.percentage >= 90) { perfTitle = "A'lo natija!"; perfDesc = "Imtihon talablarini ajoyib bajardingiz."; }
    else if (res.percentage >= 75) { perfTitle = "Yaxshi natija!"; perfDesc = "Natijangiz yaxshi, xatolarni ko‘rib chiqing."; }
    else if (res.percentage >= 60) { perfTitle = "Qoniqarli"; perfDesc = "O‘tish baliga erishdingiz."; }

    DOM.resPerformanceTitle.textContent = perfTitle;
    DOM.resPerformanceDesc.textContent = perfDesc;
    DOM.resTimeSpent.textContent = res.timeSpentFormatted;
    DOM.resTotalQ.textContent = res.total;
    DOM.resCorrectQ.textContent = res.correct;
    DOM.resWrongQ.textContent = res.wrong;
    DOM.resUnansweredQ.textContent = res.unanswered;

    DOM.sectionBreakdownList.innerHTML = "";
    const sectionStats = {};
    AppState.testQuestions.forEach(q => {
        if (!sectionStats[q.sectionName]) sectionStats[q.sectionName] = { total: 0, correct: 0 };
        sectionStats[q.sectionName].total++;
        if (AppState.answers.get(q.id) === q.correctAnswer) sectionStats[q.sectionName].correct++;
    });

    Object.keys(sectionStats).forEach(secName => {
        const stats = sectionStats[secName];
        const pct = Math.round((stats.correct / stats.total) * 100);
        const item = document.createElement("div");
        item.className = "section-bar-item";
        item.innerHTML = `
            <div class="section-bar-meta"><span>${secName}</span><span>${stats.correct} / ${stats.total} (${pct}%)</span></div>
            <div class="section-bar-track"><div class="section-bar-fill" style="width: ${pct}%"></div></div>
        `;
        DOM.sectionBreakdownList.appendChild(item);
    });
}

function formatDuration(ms) {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function renderAnalysisView(filter = "all", searchQuery = "") {
    DOM.analysisQuestionsList.innerHTML = "";
    let filtered = AppState.testQuestions.filter((q) => {
        const userAns = AppState.answers.get(q.id);
        let status = "unanswered";
        if (userAns) status = userAns === q.correctAnswer ? "correct" : "wrong";
        const isMarked = AppState.marked.get(q.id) === true;

        if (filter === "correct" && status !== "correct") return false;
        if (filter === "wrong" && status !== "wrong") return false;
        if (filter === "unanswered" && status !== "unanswered") return false;
        if (filter === "marked" && !isMarked) return false;
        if (searchQuery && !q.questionText.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
    });

    if (filtered.length === 0) {
        DOM.analysisQuestionsList.innerHTML = `<div class="card" style="text-align:center; color:var(--text-secondary);">Mos keladigan savollar topilmadi.</div>`;
        return;
    }

    filtered.forEach((q) => {
        const userAns = AppState.answers.get(q.id);
        let statusClass = "unanswered";
        let statusBadgeText = "— Javobsiz";
        if (userAns) {
            if (userAns === q.correctAnswer) { statusClass = "correct"; statusBadgeText = "✓ To‘g‘ri"; }
            else { statusClass = "wrong"; statusBadgeText = "✕ Noto‘g‘ri"; }
        }

        const card = document.createElement("div");
        card.className = `card analysis-item ${statusClass}`;

        let optionsHtml = "";
        q.options.forEach(opt => {
            let rowClass = "analysis-option-row";
            let label = "";
            if (opt.id === q.correctAnswer) { rowClass += " is-correct"; label = " (To‘g‘ri javob)"; }
            if (opt.id === userAns && userAns !== q.correctAnswer) { rowClass += " is-wrong"; label = " (Sizning javobingiz)"; }
            else if (opt.id === userAns && userAns === q.correctAnswer) { label = " (Sizning javobingiz — to‘g‘ri)"; }

            optionsHtml += `<div class="${rowClass}"><span><strong>${opt.id})</strong> ${opt.text}</span><span>${label}</span></div>`;
        });

        card.innerHTML = `
            <div class="question-meta-bar">
                <span class="badge">Savol #${AppState.testQuestions.indexOf(q) + 1}</span>
                <span class="badge badge-outline">${q.sectionName}</span>
                <span class="badge ${statusClass === 'correct' ? 'success' : statusClass === 'wrong' ? 'danger' : ''}">${statusBadgeText}</span>
            </div>
            <h3 class="question-title">${q.questionText}</h3>
            <div class="options-container">${optionsHtml}</div>
            <div class="explanation-accordion">
                <h4><i class="fa-solid fa-circle-info"></i> Rasmiy izoh:</h4>
                <p>${q.explanation || "Ushbu savol uchun izoh mavjud emas."}</p>
            </div>
        `;
        DOM.analysisQuestionsList.appendChild(card);
    });
}

function saveHistory(res) {
    try {
        let history = JSON.parse(localStorage.getItem("examHistory") || "[]");
        history.unshift(res);
        if (history.length > CONFIG.historyLimit) history.pop();
        localStorage.setItem("examHistory", JSON.stringify(history));
    } catch (e) { console.error(e); }
}

function loadHistoryView() {
    let history = [];
    try { history = JSON.parse(localStorage.getItem("examHistory") || "[]"); } catch (e) { history = []; }
    DOM.historyContentArea.innerHTML = "";

    if (history.length === 0) {
        DOM.historyContentArea.innerHTML = `
            <div class="empty-history-box">
                <i class="fa-solid fa-folder-open"></i>
                <h3>Hozircha testlar tarixi yo‘q</h3>
                <p>Imtihon topshirganingizdan so‘ng natijalaringiz shu yerda saqlanadi.</p>
            </div>
        `;
        return;
    }

    history.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-item-row";
        row.innerHTML = `
            <div class="history-meta-info">
                <strong>${item.sectionName}</strong>
                <span>${item.dateFormatted} • Vaqt: ${item.timeSpentFormatted} • Jami: ${item.total} ta savol</span>
            </div>
            <div class="history-score-badge">${item.percentage}% (${item.correct}/${item.total})</div>
        `;
        DOM.historyContentArea.appendChild(row);
    });
}

function clearHistory() {
    DOM.modalTitle.textContent = "Tarixni tozalash";
    DOM.modalDesc.textContent = "Barcha test natijalari o‘chib ketadi. Tasdiqlaysizmi?";
    DOM.modalCancelBtn.onclick = closeModal;
    DOM.modalConfirmBtn.onclick = () => {
        localStorage.removeItem("examHistory");
        loadHistoryView();
        closeModal();
        showToast("Tarix tozalandi.", "info");
    };
    openModal();
}

function initTheme() {
    const savedTheme = localStorage.getItem("appTheme") || "light";
    AppState.theme = savedTheme;
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeToggleIcon();
}

function toggleTheme() {
    AppState.theme = AppState.theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", AppState.theme);
    localStorage.setItem("appTheme", AppState.theme);
    updateThemeToggleIcon();
}

function updateThemeToggleIcon() {
    DOM.themeToggleBtn.innerHTML = AppState.theme === "light" ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
}

function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(err => console.error(err));
    else if (document.exitFullscreen) document.exitFullscreen();
}

function openModal() { DOM.modalOverlay.classList.remove("hidden"); DOM.confirmModal.classList.remove("hidden"); }
function closeModal() { DOM.modalOverlay.classList.add("hidden"); DOM.confirmModal.classList.add("hidden"); }
function openImageZoom(url) { DOM.zoomedImageEl.src = url; DOM.imageZoomModal.classList.remove("hidden"); DOM.modalOverlay.classList.remove("hidden"); }
function closeImageZoom() { DOM.imageZoomModal.classList.add("hidden"); DOM.modalOverlay.classList.add("hidden"); }

function setupEventListeners() {
    DOM.themeToggleBtn.onclick = toggleTheme;
    DOM.historyViewBtn.onclick = () => { loadHistoryView(); showView("history"); };

    DOM.sectionSelect.onchange = (e) => { AppState.selectedSectionId = e.target.value; updateMaxLimit(); updateConfigSummary(); };
    DOM.testCountInput.oninput = (e) => { AppState.requestedCount = parseInt(e.target.value) || 1; updateConfigSummary(); };

    DOM.presetBtns.forEach(btn => {
        btn.onclick = () => {
            const count = parseInt(btn.getAttribute("data-count"));
            const max = getMaxAvailableCount();
            if (count <= max) {
                DOM.testCountInput.value = count;
                AppState.requestedCount = count;
                updateConfigSummary();
            } else {
                showToast(`Bu bo‘limda atigi ${max} ta savol mavjud.`, "warning");
            }
        };
    });

    DOM.startExamBtn.onclick = startExamSession;
    DOM.sidebarToggleBtn.onclick = () => toggleSidebar(true);
    DOM.sidebarCloseBtn.onclick = () => toggleSidebar(false);
    DOM.sidebarBackdrop.onclick = () => toggleSidebar(false);
    DOM.fullscreenBtn.onclick = toggleFullscreen;
    
    DOM.exitExamBtn.onclick = () => {
        DOM.modalTitle.textContent = "Testdan chiqish";
        DOM.modalDesc.textContent = "Testdan chiqsangiz, joriy natijangiz saqlanmaydi.";
        DOM.modalCancelBtn.onclick = closeModal;
        DOM.modalConfirmBtn.onclick = () => {
            if (AppState.timerInterval) clearInterval(AppState.timerInterval);
            closeModal(); renderStartScreen();
        };
        openModal();
    };

    DOM.markQuestionBtn.onclick = toggleMarkQuestion;
    DOM.clearAnswerBtn.onclick = clearAnswer;
    DOM.prevQuestionBtn.onclick = prevQuestion;
    DOM.nextQuestionBtn.onclick = nextQuestion;

    DOM.gotoAnalysisBtn.onclick = () => { renderAnalysisView("all", ""); showView("analysis"); };
    DOM.retakeExamBtn.onclick = startExamSession;
    DOM.gotoHomeBtn.onclick = renderStartScreen;

    DOM.analysisBackBtn.onclick = () => showView("result");
    DOM.analysisSearchInput.oninput = (e) => {
        const activeTab = document.querySelector(".filter-tab.active").getAttribute("data-filter");
        renderAnalysisView(activeTab, e.target.value);
    };

    DOM.filterTabs.forEach(tab => {
        tab.onclick = () => {
            DOM.filterTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            renderAnalysisView(tab.getAttribute("data-filter"), DOM.analysisSearchInput.value);
        };
    });

    DOM.printAnalysisBtn.onclick = () => window.print();
    DOM.historyBackBtn.onclick = renderStartScreen;
    DOM.clearHistoryBtn.onclick = clearHistory;

    DOM.imageModalClose.onclick = closeImageZoom;
    DOM.modalOverlay.onclick = (e) => { if (e.target === DOM.modalOverlay) { closeModal(); closeImageZoom(); } };

    document.addEventListener("keydown", (e) => {
        if (!DOM.views.exam.classList.contains("active")) return;
        const key = e.key.toUpperCase();
        if (["A", "B", "C", "D"].includes(key)) {
            const q = AppState.testQuestions[AppState.currentIndex];
            const matchingOpt = q.options.find(o => o.id === key);
            if (matchingOpt) selectAnswer(matchingOpt.id);
        } else if (e.key === "ArrowRight") nextQuestion();
        else if (e.key === "ArrowLeft") prevQuestion();
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden && DOM.views.exam.classList.contains("active")) {
            AppState.tabSwitchCount++;
            showToast(`Diqqat! Boshqa oynaga o‘tdingiz (${AppState.tabSwitchCount})`, "warning");
        }
    });
}