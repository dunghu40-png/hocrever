/* Điều hướng 4 Chương (18 Bài học), Tìm kiếm nhanh, Lưu tiến độ LocalStorage & Chấm điểm 90 câu Trắc nghiệm */
(function () {
  const STORAGE_KEY = "re_master_academy_progress_v2";
  const THEME_KEY = "js_reverse_academy_theme";
  const PASS_THRESHOLD = 4; // Đạt >= 4/5 câu (80%) để hoàn thành bài

  const defaultState = {
    currentLessonId: 1,
    completed: {},
    bestScores: {},
    collapsedChapters: {}
  };

  let state = loadState();
  let searchQuery = "";

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState, completed: {}, bestScores: {}, collapsedChapters: {} };
      const parsed = JSON.parse(raw);
      return {
        currentLessonId: parsed.currentLessonId || 1,
        completed: parsed.completed || {},
        bestScores: parsed.bestScores || {},
        collapsedChapters: parsed.collapsedChapters || {}
      };
    } catch (_) {
      return { ...defaultState, completed: {}, bestScores: {}, collapsedChapters: {} };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInlineCode(text) {
    return escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function computeRank(completedCount, totalScore) {
    if (completedCount >= 18 && totalScore >= 82) return "Đại Kiện Tướng RE 🏆";
    if (completedCount >= 15) return "Chuyên gia Mã độc 🛡️";
    if (completedCount >= 12) return "Kỹ sư x86-64 & Ghidra ⚙️";
    if (completedCount >= 8) return "Pháp sư JSVM & WASM ⚡";
    if (completedCount >= 5) return "Thợ săn Web & AST 🔍";
    if (completedCount >= 2) return "Thực tập sinh Nhị phân";
    return "Tân binh RE";
  }

  function updateSidebarStats() {
    const lessons = window.LESSONS_DATA || [];
    const chapters = window.CHAPTERS_META || [];
    const completedCount = lessons.filter((l) => state.completed[l.id]).length;
    const totalPossible = lessons.reduce((acc, l) => acc + l.quiz.length, 0);
    const totalScore = lessons.reduce((acc, l) => acc + (state.bestScores[l.id] || 0), 0);
    const pct = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

    document.getElementById("overallProgressText").textContent = `${completedCount} / ${lessons.length} bài`;
    document.getElementById("overallProgressBar").style.width = `${pct}%`;
    document.getElementById("totalScoreText").textContent = `${totalScore} / ${totalPossible}`;
    document.getElementById("rankBadgeText").textContent = computeRank(completedCount, totalScore);

    const q = searchQuery.trim().toLowerCase();
    const nav = document.getElementById("lessonNav");

    nav.innerHTML = chapters
      .map((ch) => {
        const chLessons = lessons.filter((l) => l.chapterId === ch.id);
        const filtered = q
          ? chLessons.filter(
              (l) =>
                l.title.toLowerCase().includes(q) ||
                l.summary.toLowerCase().includes(q) ||
                String(l.id) === q
            )
          : chLessons;

        if (q && filtered.length === 0) return "";

        const chDoneCount = chLessons.filter((l) => state.completed[l.id]).length;
        const isCollapsed = !q && !!state.collapsedChapters[ch.id];

        const itemsHtml = filtered
          .map((lesson) => {
            const isDone = !!state.completed[lesson.id];
            const isActive = lesson.id === state.currentLessonId;
            const best = state.bestScores[lesson.id];
            const scoreHtml =
              typeof best === "number"
                ? `<span class="score-tag">${isDone ? "✓" : "•"} ${best}/${lesson.quiz.length}</span>`
                : `<span>Chưa làm quiz</span>`;

            return `
              <button type="button" class="nav-item ${isActive ? "active" : ""} ${isDone ? "completed" : ""}" data-lesson-id="${lesson.id}">
                <span class="nav-num">${isDone ? "✓" : lesson.id}</span>
                <span class="nav-info">
                  <span class="nav-title">${escapeHtml(lesson.title)}</span>
                  <span class="nav-meta">
                    <span>${escapeHtml(lesson.duration)}</span>
                    <span>·</span>
                    ${scoreHtml}
                  </span>
                </span>
              </button>
            `;
          })
          .join("");

        return `
          <div class="chapter-group ${isCollapsed ? "collapsed" : ""}" data-ch-group="${ch.id}">
            <button type="button" class="chapter-toggle" data-ch-toggle="${ch.id}">
              <span class="chapter-title-wrap">
                <span class="chapter-kicker">${escapeHtml(ch.kicker)}</span>
                <span class="chapter-name">${escapeHtml(ch.title)}</span>
              </span>
              <span class="chapter-right">
                <strong>${chDoneCount}/${chLessons.length}</strong>
                <span>${isCollapsed ? "▸" : "▾"}</span>
              </span>
            </button>
            <div class="chapter-lessons">
              ${itemsHtml}
            </div>
          </div>
        `;
      })
      .join("");

    nav.querySelectorAll("[data-ch-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chId = Number(btn.getAttribute("data-ch-toggle"));
        state.collapsedChapters[chId] = !state.collapsedChapters[chId];
        saveState();
        updateSidebarStats();
      });
    });

    nav.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-lesson-id"));
        selectLesson(id);
        document.getElementById("sidebar").classList.remove("open");
      });
    });
  }

  function selectLesson(lessonId) {
    const lessons = window.LESSONS_DATA || [];
    const target = lessons.find((l) => l.id === lessonId);
    if (target) {
      state.collapsedChapters[target.chapterId] = false;
    }
    state.currentLessonId = lessonId;
    saveState();
    updateSidebarStats();
    renderCurrentLesson();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentLesson() {
    const lessons = window.LESSONS_DATA || [];
    const chapters = window.CHAPTERS_META || [];
    const lesson = lessons.find((l) => l.id === state.currentLessonId) || lessons[0];
    const chapter = chapters.find((c) => c.id === lesson.chapterId);
    const isDone = !!state.completed[lesson.id];
    const best = state.bestScores[lesson.id];
    const prevLesson = lessons.find((l) => l.id === lesson.id - 1);
    const nextLesson = lessons.find((l) => l.id === lesson.id + 1);

    const container = document.getElementById("lessonContainer");
    container.innerHTML = `
      <section class="lesson-hero">
        <div class="hero-badges">
          <span class="badge badge-blue">${chapter ? escapeHtml(chapter.kicker) : ""} · Bài ${lesson.id} / ${lessons.length}</span>
          <span class="badge badge-purple">${escapeHtml(lesson.level)}</span>
          <span class="badge badge-amber">⏱ ${escapeHtml(lesson.duration)}</span>
          ${isDone ? `<span class="badge badge-green">✓ Đã hoàn thành (Điểm cao nhất: ${best}/${lesson.quiz.length})</span>` : ""}
        </div>
        <h2>Bài ${lesson.id}. ${escapeHtml(lesson.title)}</h2>
        <p class="lesson-summary">${formatInlineCode(lesson.summary)}</p>
        <div class="quick-jumps">
          <a href="#section-theory" class="jump-pill">📖 1. Lý thuyết chuyên sâu</a>
          <a href="#section-lab" class="jump-pill">🧪 2. Phòng Lab thực hành</a>
          <a href="#section-quiz" class="jump-pill">📝 3. Trắc nghiệm cuối bài (${lesson.quiz.length} câu)</a>
        </div>
      </section>

      <section class="section-card" id="section-theory">
        <h2 class="section-heading">📖 Lý thuyết chuyên sâu</h2>
        <div class="theory-content">
          ${lesson.theoryHtml}
        </div>
      </section>

      <section class="section-card lab-card" id="section-lab">
        <h2 class="section-heading">🧪 ${escapeHtml(lesson.labTitle)}</h2>
        <p class="lab-desc">${formatInlineCode(lesson.labDesc)}</p>
        <div class="lab-panel" id="labMount"></div>
      </section>

      <section class="section-card" id="section-quiz">
        <h2 class="section-heading">📝 Trắc nghiệm kiểm tra cuối bài</h2>
        <div class="quiz-meta-bar">
          <span>Đạt tối thiểu <strong>${PASS_THRESHOLD}/${lesson.quiz.length} câu đúng</strong> để hoàn thành bài học và mở khóa huy hiệu.</span>
          <span id="quizAnsweredCounter">Đã chọn: 0 / ${lesson.quiz.length}</span>
        </div>
        <div id="quizQuestionsWrap">
          ${renderQuizQuestionsHtml(lesson)}
        </div>
        <div class="quiz-result-banner" id="quizResultBanner"></div>
        <div class="quiz-footer-actions">
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="btnSubmitQuiz">✓ Nộp bài &amp; Chấm điểm</button>
            <button type="button" class="btn btn-secondary" id="btnRetryQuiz">↺ Làm lại trắc nghiệm</button>
          </div>
          ${
            nextLesson
              ? `<button type="button" class="btn btn-success" id="btnNextLessonQuiz" style="display:${isDone ? "inline-flex" : "none"}">Học tiếp Bài ${nextLesson.id}: ${escapeHtml(nextLesson.title)} →</button>`
              : ""
          }
        </div>
      </section>

      <div class="lesson-pager">
        ${
          prevLesson
            ? `<button type="button" class="btn btn-secondary" id="btnPrevLesson">← Bài ${prevLesson.id}: ${escapeHtml(prevLesson.title)}</button>`
            : `<span></span>`
        }
        ${
          nextLesson
            ? `<button type="button" class="btn btn-secondary" id="btnNextLessonBottom">Bài ${nextLesson.id}: ${escapeHtml(nextLesson.title)} →</button>`
            : `<span></span>`
        }
      </div>
    `;

    bindCopyButtons(container);
    if (typeof window.mountInteractiveLab === "function") {
      window.mountInteractiveLab(lesson.labType, document.getElementById("labMount"));
    }
    bindQuizEvents(lesson, nextLesson);

    const prevBtn = document.getElementById("btnPrevLesson");
    if (prevBtn && prevLesson) prevBtn.addEventListener("click", () => selectLesson(prevLesson.id));
    const nextBtnBottom = document.getElementById("btnNextLessonBottom");
    if (nextBtnBottom && nextLesson) nextBtnBottom.addEventListener("click", () => selectLesson(nextLesson.id));
  }

  function bindCopyButtons(root) {
    root.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pre = btn.closest(".code-wrap").querySelector("pre");
        if (!pre) return;
        navigator.clipboard.writeText(pre.innerText).then(() => {
          const old = btn.textContent;
          btn.textContent = "Đã copy ✓";
          setTimeout(() => (btn.textContent = old), 1400);
        });
      });
    });
  }

  function renderQuizQuestionsHtml(lesson) {
    return lesson.quiz
      .map(
        (item, qIdx) => `
        <div class="quiz-question-card" data-q-index="${qIdx}">
          <div class="q-header">
            <span class="q-num">Câu ${qIdx + 1}.</span>
            <span>${formatInlineCode(item.q)}</span>
          </div>
          <div class="q-options">
            ${item.options
              .map(
                (opt, optIdx) => `
                <label class="q-option" data-opt-index="${optIdx}">
                  <input type="radio" name="quiz_q_${qIdx}" value="${optIdx}" />
                  <span>${formatInlineCode(opt)}</span>
                </label>
              `
              )
              .join("")}
          </div>
          <div class="q-explanation" id="qExplain_${qIdx}">
            <strong>Giải thích:</strong> ${formatInlineCode(item.explanation)}
          </div>
        </div>
      `
      )
      .join("");
  }

  function bindQuizEvents(lesson, nextLesson) {
    const wrap = document.getElementById("quizQuestionsWrap");
    const counterEl = document.getElementById("quizAnsweredCounter");
    const bannerEl = document.getElementById("quizResultBanner");
    const submitBtn = document.getElementById("btnSubmitQuiz");
    const retryBtn = document.getElementById("btnRetryQuiz");
    const nextBtnQuiz = document.getElementById("btnNextLessonQuiz");

    wrap.addEventListener("change", () => {
      let answered = 0;
      lesson.quiz.forEach((_, qIdx) => {
        const card = wrap.querySelector(`.quiz-question-card[data-q-index="${qIdx}"]`);
        const checked = card.querySelector(`input[name="quiz_q_${qIdx}"]:checked`);
        if (checked) answered++;
        card.querySelectorAll(".q-option").forEach((lbl) => {
          lbl.classList.toggle("selected", lbl.querySelector("input").checked);
        });
      });
      counterEl.textContent = `Đã chọn: ${answered} / ${lesson.quiz.length}`;
    });

    submitBtn.addEventListener("click", () => {
      let score = 0;
      let unanswered = 0;

      lesson.quiz.forEach((_, qIdx) => {
        const card = wrap.querySelector(`.quiz-question-card[data-q-index="${qIdx}"]`);
        if (!card.querySelector(`input[name="quiz_q_${qIdx}"]:checked`)) unanswered++;
      });

      if (unanswered > 0) {
        bannerEl.className = "quiz-result-banner visible failed";
        bannerEl.innerHTML = `⚠️ Bạn còn <strong>${unanswered} câu</strong> chưa chọn đáp án. Hãy chọn đủ cả ${lesson.quiz.length} câu trước khi chấm điểm nhé!`;
        return;
      }

      lesson.quiz.forEach((item, qIdx) => {
        const card = wrap.querySelector(`.quiz-question-card[data-q-index="${qIdx}"]`);
        const chosen = Number(card.querySelector(`input[name="quiz_q_${qIdx}"]:checked`).value);
        const isCorrect = chosen === item.answer;
        if (isCorrect) score++;

        card.classList.remove("correct", "wrong");
        card.classList.add(isCorrect ? "correct" : "wrong");

        card.querySelectorAll(".q-option").forEach((lbl) => {
          const idx = Number(lbl.getAttribute("data-opt-index"));
          lbl.classList.remove("is-correct-answer", "is-wrong-choice");
          lbl.querySelector("input").disabled = true;
          if (idx === item.answer) lbl.classList.add("is-correct-answer");
          else if (idx === chosen && !isCorrect) lbl.classList.add("is-wrong-choice");
        });

        document.getElementById(`qExplain_${qIdx}`).classList.add("visible");
      });

      const prevBest = state.bestScores[lesson.id] || 0;
      if (score > prevBest) state.bestScores[lesson.id] = score;

      const passed = score >= PASS_THRESHOLD;
      if (passed) state.completed[lesson.id] = true;
      saveState();
      updateSidebarStats();

      bannerEl.className = `quiz-result-banner visible ${passed ? "passed" : "failed"}`;
      bannerEl.innerHTML = passed
        ? `🎉 <strong>Tuyệt vời! Bạn đạt ${score}/${lesson.quiz.length} câu đúng.</strong> Bài ${lesson.id} đã được ghi nhận hoàn thành!`
        : `💡 <strong>Bạn đạt ${score}/${lesson.quiz.length} câu đúng</strong> (cần tối thiểu ${PASS_THRESHOLD}/${lesson.quiz.length} để qua bài). Hãy xem phần giải thích ở từng câu rồi bấm <strong>Làm lại trắc nghiệm</strong> nhé!`;

      if (passed && nextBtnQuiz) nextBtnQuiz.style.display = "inline-flex";
      submitBtn.disabled = true;
    });

    retryBtn.addEventListener("click", () => {
      wrap.innerHTML = renderQuizQuestionsHtml(lesson);
      bannerEl.className = "quiz-result-banner";
      bannerEl.innerHTML = "";
      submitBtn.disabled = false;
      counterEl.textContent = `Đã chọn: 0 / ${lesson.quiz.length}`;
    });

    if (nextBtnQuiz && nextLesson) {
      nextBtnQuiz.addEventListener("click", () => selectLesson(nextLesson.id));
    }
  }

  function initGlobalControls() {
    if (localStorage.getItem(THEME_KEY) === "light") {
      document.body.classList.add("light-theme");
    }

    document.getElementById("btnToggleTheme").addEventListener("click", () => {
      document.body.classList.toggle("light-theme");
      localStorage.setItem(THEME_KEY, document.body.classList.contains("light-theme") ? "light" : "dark");
    });

    document.getElementById("lessonSearchInput").addEventListener("input", (e) => {
      searchQuery = e.target.value || "";
      updateSidebarStats();
    });

    document.getElementById("btnResetProgress").addEventListener("click", () => {
      if (confirm("Bạn có chắc muốn xóa toàn bộ tiến độ 18 bài và điểm số để học lại từ đầu không?")) {
        state = { currentLessonId: 1, completed: {}, bestScores: {}, collapsedChapters: {} };
        saveState();
        updateSidebarStats();
        renderCurrentLesson();
      }
    });

    const cheatModal = document.getElementById("cheatModal");
    document.getElementById("btnCheatSheet").addEventListener("click", () => cheatModal.classList.remove("hidden"));
    document.getElementById("btnCloseCheat").addEventListener("click", () => cheatModal.classList.add("hidden"));
    cheatModal.addEventListener("click", (e) => {
      if (e.target === cheatModal) cheatModal.classList.add("hidden");
    });

    document.getElementById("btnMobileMenu").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initGlobalControls();
    updateSidebarStats();
    renderCurrentLesson();
  });
})();
