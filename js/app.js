(function () {
  const { storage, utils, wordParser, aiGenerator } = window.QuizPlatform;
  const app = document.getElementById("app");

  const state = {
    answers: {},
    activeTestId: "",
    currentQuestionIndex: 0,
    uploadLoading: false,
    uploadError: "",
    uploadPreview: null,
    aiLoading: false,
    aiError: "",
    aiPreview: null,
    aiForm: {
      topicName: "",
      questionCount: 3,
      difficulty: "O‘rtacha",
      text: ""
    },
    editingTopicId: "",
    pendingDeleteId: "",
    authError: "",
    authNotice: ""
  };

  function go(route) {
    window.location.hash = route;
  }

  function setActiveNav(route) {
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const key = link.getAttribute("data-nav");
      const active =
        (key === "topics" && route.startsWith("/topics")) ||
        (key === "upload" && route.startsWith("/upload")) ||
        (key === "ai" && route.startsWith("/ai")) ||
        (key === "manage" && route.startsWith("/manage"));
      link.classList.toggle("is-active", active);
    });
  }

  function isPublicRoute(route) {
    return route === "/login" || route === "/signup";
  }

  function setAuthStatus() {
    const user = storage.getCurrentUser();
    const authStatus = document.getElementById("auth-status");
    document.body.classList.toggle("is-guest", !user);
    document.body.classList.toggle("is-authenticated", Boolean(user));

    if (!authStatus) return;
    if (!user) {
      authStatus.innerHTML = "";
      return;
    }

    const displayName = user.nickname ? `@${user.nickname}` : user.fullName || "Foydalanuvchi";
    authStatus.innerHTML = `
      <span class="user-pill">${utils.escapeHtml(displayName)}</span>
      <button class="logout-btn" type="button" data-action="logout">Chiqish</button>
    `;
  }

  function routeNeedsRedirect(route) {
    const user = storage.getCurrentUser();
    setAuthStatus();

    if (user && isPublicRoute(route)) {
      go("/");
      return true;
    }

    if (!user && !isPublicRoute(route)) {
      go(storage.getUsers().length ? "/login" : "/signup");
      return true;
    }

    return false;
  }

  function renderSignup() {
    app.innerHTML = `
      <section class="auth-page">
        <div class="auth-hero">
          <p class="eyebrow">Avval ro‘yxatdan o‘ting</p>
          <h1>Test Yechish Platformasi</h1>
          <p class="lead">Shaxsiy akkaunt yarating, keyin login qilib testlar, Word yuklash va AI test yaratish bo‘limlariga kiring.</p>
        </div>
        <article class="auth-card">
          <p class="eyebrow">Registratsiya</p>
          <h2>Ro‘yxatdan o‘tish</h2>
          <p class="muted">Ma’lumotlarni to‘ldiring. Keyingi bosqichda login qilasiz.</p>
          ${state.authError ? `<p class="alert">${utils.escapeHtml(state.authError)}</p>` : ""}
          ${state.authNotice ? `<p class="success-note">${utils.escapeHtml(state.authNotice)}</p>` : ""}
          <form data-form="signup">
            <div class="field">
              <label for="signup-name">Ism va familiya</label>
              <input id="signup-name" autocomplete="name" placeholder="Ism familiya" required />
            </div>
            <div class="field">
              <label for="signup-nickname">Nickname</label>
              <input id="signup-nickname" autocomplete="username" placeholder="nickname" required />
            </div>
            <div class="field">
              <label for="signup-password">Parol</label>
              <input id="signup-password" type="password" autocomplete="new-password" placeholder="Kamida 4 ta belgi" required />
            </div>
            <div class="field">
              <label for="signup-confirm">Parolni tasdiqlash</label>
              <input id="signup-confirm" type="password" autocomplete="new-password" placeholder="Parolni qayta kiriting" required />
            </div>
            <div class="btn-row">
              <button class="btn" type="submit">Ro‘yxatdan o‘tish</button>
              <a class="btn secondary" href="#/login">Login qilish</a>
            </div>
          </form>
        </article>
      </section>
    `;
  }

  function renderLogin() {
    const hasUsers = storage.getUsers().length > 0;
    app.innerHTML = `
      <section class="auth-page">
        <div class="auth-hero">
          <p class="eyebrow">Platformaga kirish</p>
          <h1>Test Yechish Platformasi</h1>
          <p class="lead">Ro‘yxatdan o‘tgan nickname va parolingizni kiriting. Xato ma’lumot kiritilsa platformaga kirib bo‘lmaydi.</p>
        </div>
        <article class="auth-card">
          <p class="eyebrow">Login</p>
          <h2>Kirish</h2>
          <p class="muted">${hasUsers ? "Akkauntingiz ma’lumotlari bilan kiring." : "Hali akkaunt yo‘q. Avval ro‘yxatdan o‘ting."}</p>
          ${state.authError ? `<p class="alert">${utils.escapeHtml(state.authError)}</p>` : ""}
          ${state.authNotice ? `<p class="success-note">${utils.escapeHtml(state.authNotice)}</p>` : ""}
          <form data-form="login">
            <div class="field">
              <label for="login-nickname">Nickname</label>
              <input id="login-nickname" autocomplete="username" placeholder="nickname" required />
            </div>
            <div class="field">
              <label for="login-password">Parol</label>
              <input id="login-password" type="password" autocomplete="current-password" placeholder="Parolni kiriting" required />
            </div>
            <div class="btn-row">
              <button class="btn" type="submit" ${hasUsers ? "" : "disabled"}>Kirish</button>
              <a class="btn secondary" href="#/signup">Ro‘yxatdan o‘tish</a>
            </div>
          </form>
        </article>
      </section>
    `;
  }

  function sourceBadge(test) {
    return `<span class="badge ${utils.sourceBadgeClass(test.sourceType)}">${utils.sourceLabel(test.sourceType)}</span>`;
  }

  function renderHome() {
    app.innerHTML = `
      <section class="home-panel">
        <img class="home-visual" src="assets/learning-panel.svg" alt="Test yechish uchun o‘quv paneli" />
        <div class="home-overlay">
          <div>
            <p class="eyebrow">O‘quvchilar va mustaqil tayyorlanish uchun</p>
            <h1>Test Yechish Platformasi</h1>
            <p class="lead">Mavzular bo‘yicha test yeching, yangi test qo‘shing yoki matndan AI yordamida test yarating.</p>
          </div>
          <div class="home-actions" aria-label="Asosiy amallar">
            <a class="action-card" href="#/topics">
              <span class="icon-box">${utils.icon("play")}</span>
              <span>
                <h3>Testni boshlash</h3>
                <p>Mavzuni tanlang va savollarga ketma-ket javob bering.</p>
              </span>
              <span class="btn secondary">Boshlash</span>
            </a>
            <a class="action-card" href="#/upload">
              <span class="icon-box">${utils.icon("upload")}</span>
              <span>
                <h3>Yangi test qo‘shish</h3>
                <p>Word fayldagi mavzu va savollarni avtomatik ajrating.</p>
              </span>
              <span class="btn secondary">Fayl yuklash</span>
            </a>
            <a class="action-card" href="#/ai">
              <span class="icon-box">${utils.icon("spark")}</span>
              <span>
                <h3>AI yordamida test yaratish</h3>
                <p>Ma’ruza yoki matndan faqat shu matnga asoslangan test oling.</p>
              </span>
              <span class="btn secondary">AI test yaratish</span>
            </a>
          </div>
        </div>
      </section>
    `;
  }

  function renderTopics() {
    const tests = storage.getTests();
    app.innerHTML = `
      <section class="page">
        <div class="page-header">
          <div>
            <p class="eyebrow">Testlar ro‘yxati</p>
            <h2>Mavzuni tanlang</h2>
            <p class="lead">Har bir mavzu alohida saqlanadi. Word yoki AI orqali qo‘shilgan testlar ham shu yerda ko‘rinadi.</p>
          </div>
          <a class="btn secondary" href="#/manage">${utils.icon("list")} Testlarni boshqarish</a>
        </div>
        ${
          tests.length
            ? `<div class="grid">${tests.map(renderTopicCard).join("")}</div>`
            : `<div class="empty-state"><div><h3>Hozircha test mavzulari yo‘q</h3><p class="muted">Word fayldan yoki AI yordamida yangi test qo‘shing.</p></div></div>`
        }
      </section>
    `;
  }

  function renderTopicCard(test) {
    return `
      <article class="topic-card">
        <div class="topic-meta">
          ${sourceBadge(test)}
          <span class="badge">${test.questions.length} ta savol</span>
        </div>
        <div>
          <h3>${utils.escapeHtml(test.topicName)}</h3>
          <p>Yaratilgan sana: ${utils.formatDate(test.createdAt)}</p>
        </div>
        <button class="btn" data-action="start-test" data-id="${test.id}">${utils.icon("play")} Testni boshlash</button>
      </article>
    `;
  }

  function ensureTestState(testId) {
    if (state.activeTestId !== testId) {
      state.activeTestId = testId;
      state.currentQuestionIndex = 0;
      state.answers = {};
    }
  }

  function renderTest(testId) {
    const test = storage.getTestById(testId);
    if (!test) {
      app.innerHTML = `<section class="empty-state"><div><h3>Test topilmadi</h3><p class="muted">Mavzu o‘chirilgan yoki mavjud emas.</p><a class="btn" href="#/topics">Mavzularga qaytish</a></div></section>`;
      return;
    }

    ensureTestState(testId);
    const question = test.questions[state.currentQuestionIndex];
    const answeredCount = Object.keys(state.answers).length;
    const progress = Math.round(((state.currentQuestionIndex + 1) / test.questions.length) * 100);

    app.innerHTML = `
      <section class="page">
        <div class="page-header">
          <div>
            <p class="eyebrow">Test yechish</p>
            <h2>${utils.escapeHtml(test.topicName)}</h2>
            <p class="lead">${test.questions.length} ta savol. Har bir savol uchun faqat bitta javob tanlanadi.</p>
          </div>
          <a class="btn secondary" href="#/topics">${utils.icon("back")} Mavzularga qaytish</a>
        </div>
        <div class="test-layout">
          <article class="question-card">
            <div class="question-title">
              <span class="badge">${state.currentQuestionIndex + 1}-savol</span>
              <span class="muted">${answeredCount}/${test.questions.length} ta javob tanlandi</span>
            </div>
            <h3>${utils.escapeHtml(question.question)}</h3>
            <div class="option-list" role="radiogroup" aria-label="Javob variantlari">
              ${utils.optionLetters
                .map((letter) => {
                  const checked = state.answers[question.id] === letter ? "checked" : "";
                  return `
                    <label class="option-label">
                      <input type="radio" name="answer" value="${letter}" data-action="select-answer" ${checked} />
                      <span><span class="option-letter">${letter}</span>${utils.escapeHtml(question.options[letter])}</span>
                    </label>
                  `;
                })
                .join("")}
            </div>
            <div class="question-actions">
              <button class="btn secondary" data-action="prev-question" ${state.currentQuestionIndex === 0 ? "disabled" : ""}>${utils.icon("back")} Oldingi savol</button>
              <div class="btn-row">
                <button class="btn secondary" data-action="next-question" ${state.currentQuestionIndex === test.questions.length - 1 ? "disabled" : ""}>Keyingi savol ${utils.icon("next")}</button>
                <button class="btn success" data-action="finish-test">${utils.icon("check")} Testni yakunlash</button>
              </div>
            </div>
          </article>
          <aside class="card progress-card">
            <h3>Jarayon</h3>
            <div class="progress-track" aria-label="Test jarayoni">
              <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <p class="muted" style="margin-top: 10px;">${progress}% bajarildi</p>
            <div class="topic-meta" style="margin-top: 14px;">
              ${test.questions
                .map((item, index) => {
                  const answered = state.answers[item.id] ? "green" : "";
                  return `<span class="badge ${answered}">${index + 1}</span>`;
                })
                .join("")}
            </div>
          </aside>
        </div>
      </section>
    `;
  }

  function finishTest() {
    const test = storage.getTestById(state.activeTestId);
    if (!test) return;

    let correct = 0;
    const review = test.questions.map((question) => {
      const selected = state.answers[question.id] || "";
      const isCorrect = selected === question.correctAnswer;
      if (isCorrect) correct += 1;
      return {
        question: question.question,
        options: question.options,
        selected,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        isCorrect
      };
    });

    const result = {
      topicId: test.id,
      topicName: test.topicName,
      total: test.questions.length,
      correct,
      incorrect: test.questions.length - correct,
      score: Math.round((correct / test.questions.length) * 100),
      review
    };

    storage.saveLastResult(result);
    go(`#/result/${test.id}`);
  }

  function feedback(score) {
    if (score >= 80) return "Ajoyib natija!";
    if (score >= 50) return "Yaxshi harakat qildingiz!";
    return "Yana mashq qiling!";
  }

  function renderResult(testId) {
    const result = storage.getLastResult();
    if (!result || result.topicId !== testId) {
      app.innerHTML = `<section class="empty-state"><div><h3>Natija topilmadi</h3><p class="muted">Avval testni yechib yakunlang.</p><a class="btn" href="#/topics">Mavzularga qaytish</a></div></section>`;
      return;
    }

    app.innerHTML = `
      <section class="page">
        <div class="page-header">
          <div>
            <p class="eyebrow">Natija</p>
            <h2>${feedback(result.score)}</h2>
            <p class="lead">${utils.escapeHtml(result.topicName)} mavzusi bo‘yicha yakuniy natijangiz.</p>
          </div>
          <div class="btn-row">
            <button class="btn secondary" data-action="retry-test" data-id="${result.topicId}">${utils.icon("play")} Qayta urinish</button>
            <a class="btn" href="#/topics">${utils.icon("list")} Mavzularga qaytish</a>
          </div>
        </div>
        <div class="result-summary">
          <div class="stat"><span class="muted">Umumiy ball</span><strong>${result.score}%</strong></div>
          <div class="stat"><span class="muted">To‘g‘ri javoblar</span><strong>${result.correct}</strong></div>
          <div class="stat"><span class="muted">Noto‘g‘ri javoblar</span><strong>${result.incorrect}</strong></div>
          <div class="stat"><span class="muted">Savollar soni</span><strong>${result.total}</strong></div>
        </div>
        <article class="result-card">
          <h3>To‘g‘ri javoblar tahlili</h3>
          <ul class="review-list">
            ${result.review
              .map(
                (item, index) => `
                  <li class="review-item ${item.isCorrect ? "is-correct" : "is-wrong"}">
                    <div class="topic-meta">
                      <span class="badge">${index + 1}-savol</span>
                      <span class="badge ${item.isCorrect ? "green" : "red"}">${item.isCorrect ? "To‘g‘ri" : "Noto‘g‘ri"}</span>
                    </div>
                    <h3>${utils.escapeHtml(item.question)}</h3>
                    <p><strong>Siz tanlagan javob:</strong> ${item.selected ? `${item.selected}) ${utils.escapeHtml(item.options[item.selected])}` : "Javob tanlanmagan"}</p>
                    <p><strong>To‘g‘ri javob:</strong> ${item.correctAnswer}) ${utils.escapeHtml(item.options[item.correctAnswer])}</p>
                    <p class="muted">${utils.escapeHtml(item.explanation || "")}</p>
                  </li>
                `
              )
              .join("")}
          </ul>
        </article>
      </section>
    `;
  }

  function renderUpload() {
    app.innerHTML = `
      <section class="page">
        <div class="page-header">
          <div>
            <p class="eyebrow">Yangi test</p>
            <h2>Word fayldan test qo‘shish</h2>
            <p class="lead">.doc yoki .docx fayl yuklang. Faylda mavzu nomi, savollar, A-D javoblar va to‘g‘ri javob ko‘rsatilgan bo‘lishi kerak.</p>
          </div>
          <a class="btn secondary" href="#/topics">${utils.icon("list")} Mavzular</a>
        </div>
        <article class="form-card">
          <label class="file-drop" for="word-file">
            <span class="icon-box">${utils.icon("upload")}</span>
            <strong>${state.uploadLoading ? "Fayl o‘qilmoqda..." : "Word faylni tanlang"}</strong>
            <span class="muted">Faqat .doc yoki .docx formatlari qabul qilinadi.</span>
            <input id="word-file" type="file" accept=".doc,.docx" data-action="word-file" ${state.uploadLoading ? "disabled" : ""} />
          </label>
          ${state.uploadError ? `<p class="alert">${utils.escapeHtml(state.uploadError)}</p>` : ""}
        </article>
        <details>
          <summary>Tavsiya etilgan Word fayl formati</summary>
          <pre>Mavzu: Informatika

Kompyuterning asosiy qurilmasi qaysi?
A) Monitor
B) Klaviatura
C) Protsessor
D) Printer
Javob: C

HTML nima uchun ishlatiladi?
A) Veb sahifa yaratish uchun
B) Rasm chizish uchun
C) Video montaj qilish uchun
D) O‘yin o‘ynash uchun
☑ Javob: A</pre>
        </details>
        ${state.uploadPreview ? renderUploadPreview() : ""}
      </section>
    `;
  }

  function renderUploadPreview() {
    const preview = state.uploadPreview;
    return `
      <article class="card">
        <div class="page-header">
          <div>
            <h3>Yuklangan test ko‘rinishi</h3>
            <p><strong>Mavzu nomi:</strong> ${utils.escapeHtml(preview.topicName)}</p>
            <p><strong>Savollar soni:</strong> ${preview.questions.length}</p>
          </div>
          <div class="btn-row">
            <button class="btn success" data-action="save-upload">${utils.icon("save")} Saqlash</button>
            <button class="btn secondary" data-action="cancel-upload">${utils.icon("cancel")} Bekor qilish</button>
          </div>
        </div>
        <ul class="preview-list">
          ${preview.questions
            .map(
              (question, index) => `
                <li class="preview-item">
                  <span class="badge">${index + 1}-savol</span>
                  <h3>${utils.escapeHtml(question.question)}</h3>
                  <p class="muted">To‘g‘ri javob: ${question.correctAnswer}) ${utils.escapeHtml(question.options[question.correctAnswer])}</p>
                </li>
              `
            )
            .join("")}
        </ul>
      </article>
    `;
  }

  function renderAI() {
    app.innerHTML = `
      <section class="page">
        <div class="page-header">
          <div>
            <p class="eyebrow">Matndan test</p>
            <h2>AI yordamida test yaratish</h2>
            <p class="lead">Savollar faqat kiritilgan matndan tuziladi. Matn yetarli bo‘lmasa, tizim xabar beradi.</p>
          </div>
          <a class="btn secondary" href="#/topics">${utils.icon("list")} Mavzular</a>
        </div>
        <article class="form-card">
          <div class="form-grid">
            <div class="field">
              <label for="ai-topic">Mavzu nomi</label>
              <input id="ai-topic" value="${utils.escapeHtml(state.aiForm.topicName)}" placeholder="Mavzu nomi" />
            </div>
            <div class="field">
              <label for="ai-count">Savollar soni</label>
              <input id="ai-count" type="number" min="1" max="10" value="${utils.escapeHtml(state.aiForm.questionCount)}" />
            </div>
            <div class="field">
              <label for="ai-difficulty">Qiyinlik darajasi</label>
              <select id="ai-difficulty">
                ${["Oson", "O‘rtacha", "Qiyin"]
                  .map((level) => `<option value="${level}" ${state.aiForm.difficulty === level ? "selected" : ""}>${level}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="field full">
              <label for="ai-text">Ma’ruza yoki o‘quv matni</label>
              <textarea id="ai-text" placeholder="Kamida bir nechta aniq jumla kiriting. Yil, ta’rif yoki asosiy fikrlar bo‘lsa savollar yanada chiroyli chiqadi.">${utils.escapeHtml(state.aiForm.text)}</textarea>
            </div>
          </div>
          ${state.aiError ? `<p class="alert">${utils.escapeHtml(state.aiError)}</p>` : ""}
          <div class="btn-row" style="margin-top: 16px;">
            <button class="btn" data-action="generate-ai" ${state.aiLoading ? "disabled" : ""}>${utils.icon("spark")} ${state.aiLoading ? "AI test yaratmoqda..." : "AI test yaratish"}</button>
            <button class="btn secondary" data-action="cancel-ai">${utils.icon("cancel")} Bekor qilish</button>
          </div>
        </article>
        ${state.aiPreview ? renderAIPreview() : ""}
      </section>
    `;
  }

  function renderAIPreview() {
    const preview = state.aiPreview;
    return `
      <article class="card">
        <div class="page-header">
          <div>
            <h3>AI yaratgan test ko‘rinishi</h3>
            <p><strong>Mavzu nomi:</strong> ${utils.escapeHtml(preview.topicName)}</p>
            <p><strong>Savollar soni:</strong> ${preview.questions.length}</p>
          </div>
          <div class="btn-row">
            <button class="btn success" data-action="save-ai">${utils.icon("save")} Testni saqlash</button>
            <button class="btn secondary" data-action="regenerate-ai">${utils.icon("spark")} Qayta yaratish</button>
            <button class="btn secondary" data-action="cancel-ai">${utils.icon("cancel")} Bekor qilish</button>
          </div>
        </div>
        <ul class="preview-list">
          ${preview.questions
            .map(
              (question, index) => `
                <li class="preview-item">
                  <span class="badge">${index + 1}-savol</span>
                  <h3>${utils.escapeHtml(question.question)}</h3>
                  ${utils.optionLetters.map((letter) => `<p>${letter}) ${utils.escapeHtml(question.options[letter])}</p>`).join("")}
                  <p class="muted"><strong>To‘g‘ri javob:</strong> ${question.correctAnswer}. ${utils.escapeHtml(question.explanation)}</p>
                </li>
              `
            )
            .join("")}
        </ul>
      </article>
    `;
  }

  function renderManage() {
    const tests = storage.getTests();
    const editing = storage.getTestById(state.editingTopicId) || tests[0] || null;
    if (editing && !state.editingTopicId) state.editingTopicId = editing.id;

    app.innerHTML = `
      <section class="page">
        <div class="page-header">
          <div>
            <p class="eyebrow">Admin bo‘limi</p>
            <h2>Testlarni boshqarish</h2>
            <p class="lead">Mavzularni ko‘ring, nomini tahrirlang, savol qo‘shing yoki javob variantlarini yangilang.</p>
          </div>
          <a class="btn" href="#/upload">${utils.icon("upload")} Yangi test qo‘shish</a>
        </div>
        ${
          tests.length
            ? `<div class="split">
                <aside class="manage-card">
                  <h3>Mavzular</h3>
                  <ul class="manage-list">${tests.map(renderManageTopicRow).join("")}</ul>
                </aside>
                ${editing ? renderEditor(editing) : ""}
              </div>`
            : `<div class="empty-state"><div><h3>Boshqariladigan test yo‘q</h3><p class="muted">Avval Word fayldan yoki AI orqali test yarating.</p></div></div>`
        }
      </section>
    `;
  }

  function renderManageTopicRow(test) {
    const active = state.editingTopicId === test.id ? "green" : "";
    const pending = state.pendingDeleteId === test.id;
    return `
      <li class="manage-topic-row">
        <div class="topic-meta">
          <span class="badge ${active}">${utils.escapeHtml(test.topicName)}</span>
          ${sourceBadge(test)}
          <span class="badge">${test.questions.length} ta savol</span>
        </div>
        ${
          pending
            ? `<div class="alert">Bu mavzu o‘chirilsinmi?</div>
              <div class="manage-topic-actions">
                <button class="mini-action danger" data-action="confirm-delete-topic" data-id="${test.id}">${utils.icon("trash")} Ha, o‘chirish</button>
                <button class="mini-action" data-action="cancel-delete-topic">${utils.icon("cancel")} Bekor qilish</button>
              </div>`
            : `<div class="manage-topic-actions">
                <button class="mini-action" data-action="edit-topic" data-id="${test.id}">${utils.icon("edit")} Tahrirlash</button>
                <button class="mini-action danger" data-action="ask-delete-topic" data-id="${test.id}">${utils.icon("trash")} O‘chirish</button>
              </div>`
        }
      </li>
    `;
  }

  function renderEditor(test) {
    return `
      <article class="manage-card">
        <div class="page-header">
          <div>
            <h3>Tahrirlash</h3>
            <p class="muted">${utils.escapeHtml(test.topicName)} mavzusi uchun savollar.</p>
          </div>
          <button class="btn secondary" data-action="add-question">${utils.icon("plus")} Savol qo‘shish</button>
        </div>
        <div class="field">
          <label for="manage-topic-name">Mavzu nomi</label>
          <input id="manage-topic-name" value="${utils.escapeHtml(test.topicName)}" />
        </div>
        <div class="preview-list" style="margin-top: 14px;">
          ${test.questions.map((question, index) => renderQuestionEditor(question, index)).join("")}
        </div>
        <div class="btn-row" style="margin-top: 16px;">
          <button class="btn success" data-action="save-managed-test">${utils.icon("save")} Saqlash</button>
          <a class="btn secondary" href="#/topics">${utils.icon("list")} Mavzularga qaytish</a>
        </div>
      </article>
    `;
  }

  function renderQuestionEditor(question, index) {
    return `
      <div class="editor-question" data-question-index="${index}">
        <div class="page-header">
          <span class="badge">${index + 1}-savol</span>
          <button class="mini-action danger" data-action="remove-question" data-index="${index}">${utils.icon("trash")} Savolni o‘chirish</button>
        </div>
        <div class="field">
          <label>Savol matni</label>
          <textarea data-field="question">${utils.escapeHtml(question.question)}</textarea>
        </div>
        <div class="options-editor">
          ${utils.optionLetters
            .map(
              (letter) => `
                <div class="field">
                  <label>${letter} javob</label>
                  <input data-field="option-${letter}" value="${utils.escapeHtml(question.options[letter])}" />
                </div>
              `
            )
            .join("")}
        </div>
        <div class="form-grid">
          <div class="field">
            <label>To‘g‘ri javob</label>
            <select data-field="correctAnswer">
              ${utils.optionLetters.map((letter) => `<option value="${letter}" ${question.correctAnswer === letter ? "selected" : ""}>${letter}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label>Izoh</label>
            <input data-field="explanation" value="${utils.escapeHtml(question.explanation || "")}" />
          </div>
        </div>
      </div>
    `;
  }

  function collectEditorQuestions() {
    return Array.from(document.querySelectorAll("[data-question-index]")).map((card) => {
      const options = {};
      utils.optionLetters.forEach((letter) => {
        options[letter] = utils.normalizeSpaces(card.querySelector(`[data-field="option-${letter}"]`).value);
      });
      return {
        id: storage.getTestById(state.editingTopicId)?.questions[Number(card.dataset.questionIndex)]?.id || utils.uid("savol"),
        question: utils.normalizeSpaces(card.querySelector('[data-field="question"]').value),
        options,
        correctAnswer: card.querySelector('[data-field="correctAnswer"]').value,
        explanation: utils.normalizeSpaces(card.querySelector('[data-field="explanation"]').value)
      };
    });
  }

  function addQuestionToEditingTopic() {
    storage.updateTest(state.editingTopicId, (test) => {
      test.questions.push(
        utils.createQuestion(
          "Yangi savol matni",
          { A: "A javob", B: "B javob", C: "C javob", D: "D javob" },
          "A",
          "Izoh qo‘shing."
        )
      );
      return test;
    });
    render();
  }

  function saveManagedTest() {
    const topicName = utils.normalizeSpaces(document.getElementById("manage-topic-name")?.value);
    if (!topicName) {
      utils.showToast("Mavzu nomi bo‘sh qolmasligi kerak.", "error");
      return;
    }

    const questions = collectEditorQuestions();
    const validation = utils.validateQuestions(questions);
    if (validation) {
      utils.showToast(validation, "error");
      return;
    }

    storage.updateTest(state.editingTopicId, (test) => ({
      ...test,
      topicName,
      questions
    }));
    utils.showToast("Test muvaffaqiyatli saqlandi.", "success");
    render();
  }

  function removeQuestion(index) {
    storage.updateTest(state.editingTopicId, (test) => {
      test.questions = test.questions.filter((_, questionIndex) => questionIndex !== Number(index));
      if (!test.questions.length) {
        test.questions.push(
          utils.createQuestion(
            "Yangi savol matni",
            { A: "A javob", B: "B javob", C: "C javob", D: "D javob" },
            "A",
            "Izoh qo‘shing."
          )
        );
      }
      return test;
    });
    render();
  }

  async function handleWordFile(file) {
    state.uploadLoading = true;
    state.uploadError = "";
    state.uploadPreview = null;
    renderUpload();

    try {
      const parsed = await wordParser.parseWordFile(file);
      state.uploadPreview = parsed;
      utils.showToast("Fayl muvaffaqiyatli o‘qildi.", "success");
    } catch (error) {
      state.uploadError = error.message || "Faylni o‘qishda xatolik yuz berdi.";
      utils.showToast(state.uploadError, "error");
    } finally {
      state.uploadLoading = false;
      renderUpload();
    }
  }

  function saveUploadPreview() {
    if (!state.uploadPreview) return;
    const test = {
      id: utils.uid("word"),
      topicName: state.uploadPreview.topicName,
      sourceType: "word-upload",
      questions: state.uploadPreview.questions,
      createdAt: new Date().toISOString()
    };
    storage.saveNewTest(test);
    state.uploadPreview = null;
    utils.showToast("Word fayldan test saqlandi.", "success");
    go("/topics");
  }

  function syncAIForm() {
    state.aiForm = {
      topicName: document.getElementById("ai-topic")?.value || state.aiForm.topicName,
      questionCount: document.getElementById("ai-count")?.value || state.aiForm.questionCount,
      difficulty: document.getElementById("ai-difficulty")?.value || state.aiForm.difficulty,
      text: document.getElementById("ai-text")?.value || state.aiForm.text
    };
  }

  function generateAI() {
    syncAIForm();
    state.aiLoading = true;
    state.aiError = "";
    state.aiPreview = null;
    renderAI();

    window.setTimeout(() => {
      const result = aiGenerator.generateTest(state.aiForm);
      state.aiLoading = false;
      if (result.error) {
        state.aiError = result.error;
        utils.showToast(result.error, "error");
      } else {
        state.aiPreview = result;
        utils.showToast("AI test ko‘rinishi tayyor.", "success");
      }
      renderAI();
    }, 450);
  }

  function saveAIPreview() {
    if (!state.aiPreview) return;
    const validation = utils.validateQuestions(state.aiPreview.questions);
    if (validation) {
      utils.showToast(validation, "error");
      return;
    }
    storage.saveNewTest({
      id: utils.uid("ai"),
      topicName: state.aiPreview.topicName,
      sourceType: "ai-generated",
      questions: state.aiPreview.questions,
      createdAt: new Date().toISOString()
    });
    state.aiPreview = null;
    utils.showToast("AI yordamida yaratilgan test saqlandi.", "success");
    go("/topics");
  }

  function cancelAI() {
    state.aiError = "";
    state.aiPreview = null;
    state.aiLoading = false;
    state.aiForm = { topicName: "", questionCount: 3, difficulty: "O‘rtacha", text: "" };
    renderAI();
  }

  function handleSignup() {
    const fullName = utils.normalizeSpaces(document.getElementById("signup-name")?.value);
    const nickname = utils.normalizeSpaces(document.getElementById("signup-nickname")?.value).toLowerCase();
    const password = document.getElementById("signup-password")?.value || "";
    const confirm = document.getElementById("signup-confirm")?.value || "";

    state.authError = "";
    state.authNotice = "";

    if (fullName.length < 2) {
      state.authError = "Ism va familiyani to‘liq kiriting.";
      renderSignup();
      return;
    }
    if (!/^[a-z0-9_-]{3,20}$/.test(nickname)) {
      state.authError = "Nickname 3-20 ta belgi bo‘lsin. Faqat lotin harflari, raqam, _ yoki - ishlating.";
      renderSignup();
      return;
    }
    if (password.length < 4) {
      state.authError = "Parol kamida 4 ta belgidan iborat bo‘lishi kerak.";
      renderSignup();
      return;
    }
    if (password !== confirm) {
      state.authError = "Parollar bir xil emas.";
      renderSignup();
      return;
    }

    const result = storage.registerUser({ fullName, nickname, password });
    if (!result.ok) {
      state.authError = result.message;
      renderSignup();
      return;
    }

    state.authNotice = "Ro‘yxatdan o‘tish muvaffaqiyatli yakunlandi. Endi login qiling.";
    utils.showToast(state.authNotice, "success");
    go("/login");
  }

  function handleLogin() {
    const nickname = utils.normalizeSpaces(document.getElementById("login-nickname")?.value).toLowerCase();
    const password = document.getElementById("login-password")?.value || "";

    state.authError = "";
    state.authNotice = "";

    const result = storage.loginUser({ nickname, password });
    if (!result.ok) {
      state.authError = result.message;
      utils.showToast(result.message, "error");
      renderLogin();
      return;
    }

    utils.showToast("Xush kelibsiz! Platformaga kirdingiz.", "success");
    setAuthStatus();
    go("/");
  }

  function handleSubmit(event) {
    const form = event.target.closest("[data-form]");
    if (!form) return;
    event.preventDefault();

    if (form.dataset.form === "signup") handleSignup();
    if (form.dataset.form === "login") handleLogin();
  }

  function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === "start-test") go(`/test/${id}`);
    if (action === "logout") {
      storage.logoutUser();
      state.authError = "";
      state.authNotice = "Tizimdan chiqdingiz.";
      utils.showToast("Tizimdan chiqdingiz.", "success");
      setAuthStatus();
      go("/login");
    }
    if (action === "prev-question") {
      state.currentQuestionIndex = Math.max(0, state.currentQuestionIndex - 1);
      render();
    }
    if (action === "next-question") {
      const test = storage.getTestById(state.activeTestId);
      state.currentQuestionIndex = Math.min((test?.questions.length || 1) - 1, state.currentQuestionIndex + 1);
      render();
    }
    if (action === "finish-test") finishTest();
    if (action === "retry-test") {
      state.activeTestId = "";
      go(`/test/${id}`);
    }
    if (action === "save-upload") saveUploadPreview();
    if (action === "cancel-upload") {
      state.uploadError = "";
      state.uploadPreview = null;
      renderUpload();
    }
    if (action === "generate-ai" || action === "regenerate-ai") generateAI();
    if (action === "save-ai") saveAIPreview();
    if (action === "cancel-ai") cancelAI();
    if (action === "edit-topic") {
      state.editingTopicId = id;
      state.pendingDeleteId = "";
      render();
    }
    if (action === "ask-delete-topic") {
      state.pendingDeleteId = id;
      render();
    }
    if (action === "cancel-delete-topic") {
      state.pendingDeleteId = "";
      render();
    }
    if (action === "confirm-delete-topic") {
      storage.deleteTest(id);
      if (state.editingTopicId === id) state.editingTopicId = "";
      state.pendingDeleteId = "";
      utils.showToast("Mavzu o‘chirildi.", "success");
      render();
    }
    if (action === "add-question") addQuestionToEditingTopic();
    if (action === "remove-question") removeQuestion(target.dataset.index);
    if (action === "save-managed-test") saveManagedTest();
  }

  function handleChange(event) {
    const action = event.target.dataset.action;
    if (action === "select-answer") {
      const test = storage.getTestById(state.activeTestId);
      const question = test?.questions[state.currentQuestionIndex];
      if (question) state.answers[question.id] = event.target.value;
      render();
    }
    if (action === "word-file" && event.target.files?.[0]) {
      handleWordFile(event.target.files[0]);
    }
  }

  function render() {
    const route = (window.location.hash || "#/").replace(/^#/, "") || "/";
    if (routeNeedsRedirect(route)) return;
    setActiveNav(route);

    if (route === "/signup") return renderSignup();
    if (route === "/login") return renderLogin();
    if (route === "/" || route === "") return renderHome();
    if (route === "/topics") return renderTopics();
    if (route.startsWith("/test/")) return renderTest(decodeURIComponent(route.split("/test/")[1]));
    if (route.startsWith("/result/")) return renderResult(decodeURIComponent(route.split("/result/")[1]));
    if (route === "/upload") return renderUpload();
    if (route === "/ai") return renderAI();
    if (route === "/manage") return renderManage();

    renderHome();
  }

  document.addEventListener("click", handleClick);
  document.addEventListener("change", handleChange);
  document.addEventListener("submit", handleSubmit);
  window.addEventListener("hashchange", render);
  render();
})();
