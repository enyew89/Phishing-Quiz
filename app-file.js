(function () {
  function shuffleArray(input) {
    const array = [...input];
    for (let index = array.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [array[index], array[swapIndex]] = [array[swapIndex], array[index]];
    }
    return array;
  }

  const COLORS = ['#1463ff', '#2dcf8f', '#ffbf5e', '#ff7468', '#8f7dff'];
  function fireConfetti(durationMs = 3000) {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const pieces = [];
    const pieceCount = Math.max(120, Math.floor(window.innerWidth / 10));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    for (let i = 0; i < pieceCount; i += 1) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        width: 6 + Math.random() * 6,
        height: 8 + Math.random() * 10,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        speedY: 1.8 + Math.random() * 2.8,
        speedX: -1.5 + Math.random() * 3,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.05 + Math.random() * 0.07
      });
    }

    const startTime = performance.now();
    let animationFrameId = 0;

    const drawFrame = (now) => {
      const elapsed = now - startTime;
      context.clearRect(0, 0, canvas.width, canvas.height);

      pieces.forEach((piece) => {
        piece.y += piece.speedY;
        piece.x += piece.speedX;
        piece.tilt += piece.tiltSpeed;

        if (piece.y > canvas.height + 20) {
          piece.y = -20;
          piece.x = Math.random() * canvas.width;
        }

        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(Math.sin(piece.tilt));
        context.fillStyle = piece.color;
        context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        context.restore();
      });

      if (elapsed < durationMs) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      } else {
        context.clearRect(0, 0, canvas.width, canvas.height);
        window.removeEventListener('resize', resize);
        window.cancelAnimationFrame(animationFrameId);
      }
    };

    window.addEventListener('resize', resize);
    animationFrameId = window.requestAnimationFrame(drawFrame);
  }

  function WelcomeScreen({ quizTitle, defaultName, lastResult, selectedLanguage, hasSavedProgress }) {
    const safeName = defaultName || '';
    const safeLanguage = supportedLanguages.includes(selectedLanguage) ? selectedLanguage : 'en';

    return `
      <section class="card" aria-labelledby="welcome-title">
        <h2 id="welcome-title" class="card-title">${quizTitle}</h2>
        <p class="card-subtitle">${t('welcome.subtitle')}</p>

        <form id="welcome-form" novalidate>
          <div class="form-row">
            <label class="label" for="quiz-language">${t('welcome.languageLabel')}</label>
            <select class="input" id="quiz-language" name="language" aria-label="${t('welcome.languageLabel')}">
              <option value="en" ${safeLanguage === 'en' ? 'selected' : ''}>English</option>
              <option value="am" ${safeLanguage === 'am' ? 'selected' : ''}>አማርኛ</option>
              <option value="ar" ${safeLanguage === 'ar' ? 'selected' : ''}>العربية</option>
            </select>
          </div>

          <div class="form-row">
            <label class="label" for="user-name">${t('welcome.nameLabel')}</label>
            <input class="input" id="user-name" name="userName" type="text" maxlength="50" placeholder="${t('welcome.namePlaceholder')}" value="${safeName}" />
          </div>

          <div class="button-row">
            <button class="button button-primary" type="submit">${t('welcome.start')}</button>
            <button class="button button-secondary" type="button" id="continue-anonymous">${t('welcome.continueAnonymous')}</button>
            ${hasSavedProgress ? `<button class="button button-secondary" type="button" id="resume-quiz">${t('welcome.resume')}</button>` : ''}
          </div>
        </form>

        ${lastResult ? `
          <aside class="last-result" aria-label="Last quiz result">
            <strong>${t('welcome.lastResultPrefix')}</strong>
            ${lastResult.name} scored ${lastResult.score}% (${getLevelLabel(lastResult.levelKey || lastResult.level)}) on ${new Date(lastResult.date).toLocaleString()}.
          </aside>
        ` : ''}

        <dialog id="consent-dialog" class="consent-dialog" aria-labelledby="consent-title">
          <form method="dialog" class="consent-content">
            <h3 id="consent-title" class="card-title" style="font-size: 1.2rem; margin-bottom: 0.6rem;">${t('consent.title')}</h3>
            <p class="card-subtitle" style="margin-bottom: 0.8rem;">
              ${t('consent.body')}
            </p>
            <div class="button-row">
              <button id="agree-consent" class="button button-primary" value="agree">${t('consent.agree')}</button>
              <button class="button button-secondary" value="cancel">${t('consent.cancel')}</button>
            </div>
          </form>
        </dialog>
      </section>
    `;
  }

  function QuestionCard({ question, selectedOption }) {
    const optionsMarkup = question.options
      .map((option) => {
        const optionId = `option-${question.id}-${option.key}`;
        const isChecked = selectedOption === option.key ? 'checked' : '';

        return `
          <label class="option" for="${optionId}">
            <input class="option-input" id="${optionId}" type="radio" name="answer" value="${option.key}" ${isChecked} />
            <span>${option.text}</span>
          </label>
        `;
      })
      .join('');

    return `
      <article>
        <h3 class="question-text">${question.text}</h3>
        <fieldset class="options" aria-label="Answer options">
          ${optionsMarkup}
        </fieldset>
      </article>
    `;
  }

  function QuizScreen({ question, current, total, selectedOption, showValidation, isBookmarked, bookmarkCount }) {
    const progress = Math.round((current / total) * 100);
    const buttonText = current === total ? t('quiz.finish') : t('quiz.next');

    return `
      <section class="card" aria-labelledby="quiz-title">
        <h2 id="quiz-title" class="card-title">${t('quiz.title')}</h2>
        <div class="meta-grid">
          <span class="progress-text">${t('quiz.questionOf', { current, total })}</span>
          <div class="progress-track" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100" aria-label="Quiz progress">
            <div class="progress-fill" style="width: ${progress}%"></div>
          </div>
        </div>

        ${QuestionCard({ question, selectedOption })}

        <div class="button-row" style="margin-top: 1rem;">
          <button id="next-question" class="button button-primary" type="button" ${selectedOption ? '' : 'disabled'}>${buttonText}</button>
          <button id="bookmark-question" class="button button-secondary" type="button">${isBookmarked ? t('quiz.unbookmark') : t('quiz.bookmark')}</button>
          <button id="end-quiz" class="button button-secondary" type="button">${t('quiz.end')}</button>
        </div>

        <p class="status-message" role="alert">${showValidation ? t('quiz.selectAnswer') : t('quiz.savedProgress')}</p>
        <p class="bookmark-message">${isBookmarked ? t('quiz.bookmarked') : t('quiz.bookmarkCount', { count: bookmarkCount })}</p>

        <dialog id="end-quiz-dialog" class="consent-dialog" aria-labelledby="end-quiz-title">
          <form method="dialog" class="consent-content">
            <h3 id="end-quiz-title" class="card-title" style="font-size: 1.2rem; margin-bottom: 0.6rem;">${t('endDialog.title')}</h3>
            <p class="card-subtitle" style="margin-bottom: 0.8rem;">
              ${t('endDialog.body')}
            </p>
            <div class="button-row">
              <button id="confirm-end-quiz" class="button button-primary" value="end">${t('endDialog.end')}</button>
              <button class="button button-secondary" value="cancel">${t('endDialog.continue')}</button>
            </div>
          </form>
        </dialog>
      </section>
    `;
  }

  function ResultScreen({ name, score, levelKey, recommendation, bookmarkedCount }) {
    const levelLabel = getLevelLabel(levelKey);
    const levelClass = levelKey === 'high' ? 'level-high' : levelKey === 'moderate' ? 'level-moderate' : 'level-low';

    return `
      <section class="card" aria-labelledby="result-title">
        <h2 id="result-title" class="card-title">${t('result.title')}</h2>
        <p class="card-subtitle">${t('result.subtitle')}</p>

        <div class="result-summary">
          <div><strong>${t('result.name')}:</strong> ${name}</div>
          <div><strong>${t('result.score')}:</strong> ${score}%</div>
          <div>
            <strong>${t('result.level')}:</strong>
            <span class="result-chip ${levelClass}">${levelLabel}</span>
          </div>
          <div><strong>${t('result.recommendation')}:</strong> ${recommendation}</div>
          <div><strong>${t('quiz.reviewBookmarked')}:</strong> ${bookmarkedCount}</div>
        </div>

        <div class="button-row">
          <button id="review-answers" class="button button-secondary" type="button">${t('result.review')}</button>
          <button id="review-bookmarked" class="button button-secondary" type="button">${t('result.reviewBookmarked')}</button>
          <button id="restart-quiz" class="button button-primary" type="button">${t('result.restart')}</button>
        </div>
      </section>
    `;
  }

  function ReviewScreen({ reviewItems, bookmarkedOnly = false }) {
    const items = bookmarkedOnly ? reviewItems.filter((item) => item.bookmarked) : reviewItems;

    return `
      <section class="card review-card" aria-labelledby="review-title">
        <h2 id="review-title" class="card-title">${t('review.title')}</h2>
        <p class="card-subtitle">${t('review.subtitle')}</p>

        ${bookmarkedOnly && !items.length ? `<p class="review-empty">${t('review.emptyBookmarks')}</p>` : ''}

        <div class="review-list">
          ${items.map((item, index) => `
            <article class="review-item">
              <div class="review-header">
                <h3 class="question-text review-question">${index + 1}. ${item.question.text}</h3>
                <div class="review-badges">
                  <span class="result-chip ${item.isCorrect ? 'level-high' : 'level-low'}">${item.isCorrect ? t('review.correct') : t('review.incorrect')}</span>
                  ${item.bookmarked ? `<span class="result-chip level-moderate">${t('review.bookmarked')}</span>` : ''}
                </div>
              </div>

              <div class="review-grid">
                <div><strong>${t('review.yourAnswer')}:</strong> ${item.selectedAnswerText}</div>
                <div><strong>${t('review.correctAnswer')}:</strong> ${item.correctAnswerText}</div>
                <div class="review-explanation"><strong>${t('review.explanation')}:</strong> ${item.explanation}</div>
              </div>
            </article>
          `).join('')}
        </div>

        <div class="button-row review-actions">
          <button id="back-to-results" class="button button-secondary" type="button">${t('review.backToResults')}</button>
          <button id="restart-quiz-from-review" class="button button-primary" type="button">${t('review.restart')}</button>
        </div>
      </section>
    `;
  }

  const appElement = document.getElementById('app');
  const themeToggleButton = document.getElementById('theme-toggle');
  const memoryStorage = new Map();
  const brandElement = document.querySelector('.brand');
  const i18n = window.CYBER_QUIZ_I18N || null;
  const supportedLanguages = i18n?.supportedLanguages || ['en', 'am', 'ar'];
  const STORAGE_KEYS = {
    theme: 'cyberQuizTheme',
    lastResult: 'cyberQuizLastResult',
    name: 'cyberQuizName',
    scoreHistory: 'cyberQuizScoreHistory',
    language: 'cyberQuizLanguage',
    progress: 'cyberQuizProgress',
    bookmarks: 'cyberQuizBookmarks'
  };

  const RECOMMENDATIONS = {
    low: 'Your score suggests high risk exposure. Review phishing red flags and complete awareness training modules this week.',
    moderate: 'You have a solid baseline. Keep practicing email verification and suspicious link detection to strengthen habits.',
    high: 'Excellent awareness. Continue staying updated on new social engineering tactics and mentor peers when possible.'
  };

  let localeMessages = i18n?.defaultLocale || {};
  let t = i18n ? i18n.createTranslator(localeMessages) : ((key, values = {}, fallback = '') => fallback || key);

  const state = {
    status: 'loading',
    title: 'Cybersecurity Awareness Quiz',
    quizTitleByLang: {},
    language: storageGet(STORAGE_KEYS.language, 'en'),
    userName: '',
    rawQuestions: [],
    questions: [],
    currentQuestionIndex: 0,
    selectedOption: '',
    answers: [],
    showValidation: false,
    result: null,
    lastResult: getLastResult(),
    scoreHistory: getScoreHistory(),
    pendingStart: null,
    bookmarks: new Set(getBookmarks()),
    savedProgress: getSavedProgress(),
    reviewMode: false
  };

  initialize();

  async function initialize() {
    await applyLocale(state.language);
    loadTheme();
    bindThemeToggle();

    try {
      const quizData = await loadQuestions();
      state.quizTitleByLang = quizData.quizTitle || {};
      state.title = state.quizTitleByLang[state.language] || state.quizTitleByLang.en || state.title;
      state.rawQuestions = quizData.questions || [];
      if (state.savedProgress && state.savedProgress.questions) {
        if (state.savedProgress.language) {
          state.language = state.savedProgress.language;
          await applyLocale(state.language);
        }
        restoreQuizProgress(state.savedProgress);
        return;
      }

      state.status = 'welcome';
    } catch {
      state.status = 'error';
    }

    render();
  }

  async function loadQuestions() {
    try {
      const response = await fetch('./phishing_social_engineering_quiz_30_questions.json');
      if (response.ok) return response.json();
    } catch {
    }

    if (window.CYBER_QUIZ_QUESTIONS) {
      return window.CYBER_QUIZ_QUESTIONS;
    }

    throw new Error('Unable to load quiz data');
  }

  async function applyLocale(language) {
    if (!i18n) {
      return;
    }

    localeMessages = await i18n.loadLocale(language);
    t = i18n.createTranslator(localeMessages);

    if (brandElement) {
      brandElement.textContent = t('app.brand');
    }

    document.title = t('app.title');
  }

  function prepareQuestions(rawQuestions, language) {
    const seenIds = new Set();
    const textFrequency = new Map();

    rawQuestions.forEach((question) => {
      const localizedText = question?.question?.[language] || question?.question?.en || 'Question text unavailable';
      textFrequency.set(localizedText, (textFrequency.get(localizedText) || 0) + 1);
    });

    const normalized = rawQuestions
      .filter((question) => {
        if (!question || seenIds.has(question.id)) return false;
        seenIds.add(question.id);
        return true;
      })
      .map((question) => {
        const localizedText = question.question?.[language] || question.question?.en || 'Question text unavailable';
        const options = Object.entries(question.options || {}).map(([key, optionValue]) => ({
          key,
          text: optionValue?.[language] || optionValue?.en || 'Option unavailable',
          isCorrect: key === question.correctAnswer
        }));

        const displayText = textFrequency.get(localizedText) > 1 ? `${localizedText} (Item ${question.id})` : localizedText;

        return {
          id: question.id,
          category: question.category,
          text: displayText,
          options: shuffleArray(options),
          explanation: buildExplanation(question, options, language),
          correctAnswerText: options.find((option) => option.isCorrect)?.text || ''
        };
      })
      .filter((question) => question.options.length > 0);

    return shuffleArray(normalized);
  }

  async function startQuiz({ name, language }) {
    state.language = language || state.language;
    await applyLocale(state.language);
    storageSet(STORAGE_KEYS.language, state.language);
    state.title = state.quizTitleByLang[state.language] || state.quizTitleByLang.en || state.title;

    state.userName = name?.trim() || 'Anonymous';
    storageSet(STORAGE_KEYS.name, state.userName === 'Anonymous' ? '' : state.userName);
    state.questions = prepareQuestions(state.rawQuestions, state.language);
    state.currentQuestionIndex = 0;
    state.selectedOption = '';
    state.answers = [];
    state.showValidation = false;
    state.result = null;
    state.reviewMode = false;
    state.bookmarks = new Set();
    state.status = 'quiz';
    saveQuizProgress();
    render();
  }

  function saveCurrentAnswer() {
    const currentQuestion = state.questions[state.currentQuestionIndex];
    if (!currentQuestion || !state.selectedOption) return;

    state.answers.push({
      questionId: currentQuestion.id,
      selectedOption: state.selectedOption,
      correctOption: currentQuestion.options.find((option) => option.isCorrect)?.key
    });
  }

  function recordAnswerAndMove() {
    if (!state.selectedOption) {
      state.showValidation = true;
      render();
      return;
    }

    saveCurrentAnswer();

    state.showValidation = false;
    state.selectedOption = '';

    if (state.currentQuestionIndex + 1 >= state.questions.length) {
      finalizeResult();
      state.status = 'result';
      render();
      return;
    }

    state.currentQuestionIndex += 1;
    saveQuizProgress();
    render();
  }

  function endQuizEarly() {
    if (state.selectedOption) {
      saveCurrentAnswer();
    }

    finalizeResult({ endedEarly: true });
    state.status = 'result';
    state.showValidation = false;
    state.selectedOption = '';
    clearQuizProgress();
    render();
  }

  function finalizeResult({ endedEarly = false } = {}) {
    const answeredCount = Math.max(state.answers.length, 1);
    const denominator = endedEarly ? answeredCount : state.questions.length;
    const correctAnswers = state.answers.filter((answer) => answer.selectedOption === answer.correctOption).length;
    const score = Math.round((correctAnswers / denominator) * 100);
    const levelKey = getAwarenessLevel(score);

    state.result = {
      name: state.userName || 'Anonymous',
      score,
      levelKey,
      level: getLevelLabel(levelKey),
      recommendation: getRecommendation(levelKey),
      date: new Date().toISOString(),
      bookmarkedCount: state.bookmarks.size
    };

    state.lastResult = state.result;
    state.scoreHistory.push(state.result);

    window.latestQuizResult = state.result;
    window.quizScoreHistory = [...state.scoreHistory];

    storageSetJSON(STORAGE_KEYS.lastResult, state.result);
    storageSetJSON(STORAGE_KEYS.scoreHistory, state.scoreHistory);
    clearQuizProgress();

    if (score > 80) {
      fireConfetti();
    }
  }

  function getAwarenessLevel(score) {
    if (score <= 40) return 'low';
    if (score <= 70) return 'moderate';
    return 'high';
  }

  function getRecommendation(levelKey) {
    const normalized = normalizeLevelKey(levelKey);
    if (normalized === 'low') return RECOMMENDATIONS.low;
    if (normalized === 'moderate') return RECOMMENDATIONS.moderate;
    return RECOMMENDATIONS.high;
  }

  function getLevelLabel(levelKey) {
    const normalized = normalizeLevelKey(levelKey);
    const fallback = normalized === 'high' ? 'High Awareness' : normalized === 'moderate' ? 'Moderate Awareness' : 'Low Awareness';
    return t(`levels.${normalized}`, {}, fallback);
  }

  function normalizeLevelKey(levelKey) {
    if (levelKey === 'high' || levelKey === 'High Awareness') return 'high';
    if (levelKey === 'moderate' || levelKey === 'Moderate Awareness') return 'moderate';
    if (levelKey === 'low' || levelKey === 'Low Awareness') return 'low';
    return 'low';
  }

  function buildExplanation(question, options, language) {
    const correctOption = options.find((option) => option.isCorrect);
    const correctAnswer = correctOption?.text || question.correctAnswerText || '';
    const category = question.category || 'default';
    const explanationKey = `explanations.${category}`;
    const fallbackKey = i18n ? 'explanations.default' : 'The correct answer is {answer}.';
    return t(explanationKey, { answer: correctAnswer, language }, t(fallbackKey, { answer: correctAnswer }, ''));
  }

  function getBookmarks() {
    return storageGetJSON(STORAGE_KEYS.bookmarks, []);
  }

  function getSavedProgress() {
    return storageGetJSON(STORAGE_KEYS.progress, null);
  }

  function saveQuizProgress() {
    const progress = {
      language: state.language,
      userName: state.userName,
      currentQuestionIndex: state.currentQuestionIndex,
      selectedOption: state.selectedOption,
      answers: state.answers,
      questions: state.questions,
      bookmarks: [...state.bookmarks],
      timestamp: new Date().toISOString()
    };

    storageSetJSON(STORAGE_KEYS.progress, progress);
    storageSetJSON(STORAGE_KEYS.bookmarks, [...state.bookmarks]);
    state.savedProgress = progress;
  }

  function clearQuizProgress() {
    try {
      localStorage.removeItem(STORAGE_KEYS.progress);
      localStorage.removeItem(STORAGE_KEYS.bookmarks);
    } catch {
      memoryStorage.delete(STORAGE_KEYS.progress);
      memoryStorage.delete(STORAGE_KEYS.bookmarks);
    }
    state.savedProgress = null;
  }

  function restoreQuizProgress(progress) {
    if (!progress || !progress.questions) return false;

    state.language = progress.language || state.language;
    state.userName = progress.userName || 'Anonymous';
    state.questions = progress.questions;
    state.currentQuestionIndex = Number.isInteger(progress.currentQuestionIndex) ? progress.currentQuestionIndex : 0;
    state.selectedOption = progress.selectedOption || '';
    state.answers = Array.isArray(progress.answers) ? progress.answers : [];
    state.showValidation = false;
    state.result = null;
    state.reviewMode = false;
    state.bookmarks = new Set(Array.isArray(progress.bookmarks) ? progress.bookmarks : []);
    state.status = 'quiz';
    saveQuizProgress();
    render();
    return true;
  }

  function toggleBookmark() {
    const currentQuestion = state.questions[state.currentQuestionIndex];
    if (!currentQuestion) return;

    if (state.bookmarks.has(currentQuestion.id)) {
      state.bookmarks.delete(currentQuestion.id);
    } else {
      state.bookmarks.add(currentQuestion.id);
    }

    saveQuizProgress();
    render();
  }

  function getReviewItems() {
    return state.questions.map((question) => {
      const answer = state.answers.find((entry) => entry.questionId === question.id);
      const selectedOption = question.options.find((option) => option.key === answer?.selectedOption);
      const correctOption = question.options.find((option) => option.isCorrect);

      return {
        question,
        selectedAnswerText: selectedOption?.text || t('review.unanswered'),
        correctAnswerText: correctOption?.text || question.correctAnswerText || '',
        explanation: question.explanation,
        isCorrect: Boolean(answer && answer.selectedOption === answer.correctOption),
        bookmarked: state.bookmarks.has(question.id)
      };
    });
  }

  function getLastResult() {
    return storageGetJSON(STORAGE_KEYS.lastResult, null);
  }

  function getScoreHistory() {
    return storageGetJSON(STORAGE_KEYS.scoreHistory, []);
  }

  function loadTheme() {
    const storedTheme = storageGet(STORAGE_KEYS.theme, 'light');
    document.documentElement.setAttribute('data-theme', storedTheme);
    updateThemeButtonLabel(storedTheme);
  }

  function bindThemeToggle() {
    themeToggleButton?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      storageSet(STORAGE_KEYS.theme, next);
      updateThemeButtonLabel(next);
    });
  }

  function updateThemeButtonLabel(theme) {
    if (!themeToggleButton) return;
    themeToggleButton.textContent = theme === 'light' ? t('theme.dark') : t('theme.light');
  }

  function restartQuiz() {
    const savedName = storageGet(STORAGE_KEYS.name, '');
    state.userName = savedName;
    state.status = 'welcome';
    state.currentQuestionIndex = 0;
    state.selectedOption = '';
    state.answers = [];
    state.result = null;
    state.showValidation = false;
    state.reviewMode = false;
    state.bookmarks = new Set();
    clearQuizProgress();
    render();
  }

  function viewReview(bookmarkedOnly = false) {
    state.reviewMode = bookmarkedOnly ? 'bookmarked' : 'all';
    state.status = 'review';
    render();
  }

  function render() {
    if (!appElement) return;

    if (state.status === 'loading') {
      appElement.innerHTML = `<section class="card"><h2 class="card-title">${t('messages.loading')}</h2></section>`;
      return;
    }

    if (state.status === 'error') {
      appElement.innerHTML = `<section class="card"><h2 class="card-title">${t('messages.loadError')}</h2><p class="card-subtitle">${t('messages.loadErrorHint')}</p></section>`;
      return;
    }

    if (state.status === 'welcome') {
      appElement.innerHTML = WelcomeScreen({
        quizTitle: state.title,
        defaultName: storageGet(STORAGE_KEYS.name, ''),
        lastResult: state.lastResult,
        selectedLanguage: state.language,
        hasSavedProgress: Boolean(state.savedProgress)
      });

      const welcomeForm = document.getElementById('welcome-form');
      const anonymousButton = document.getElementById('continue-anonymous');
      const resumeButton = document.getElementById('resume-quiz');
      const consentDialog = document.getElementById('consent-dialog');
      const agreeButton = document.getElementById('agree-consent');

      welcomeForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const formData = new FormData(welcomeForm);
        state.pendingStart = {
          name: formData.get('userName'),
          language: formData.get('language') || state.language
        };
        consentDialog?.showModal();
      });

      anonymousButton?.addEventListener('click', () => {
        const languageSelect = document.getElementById('quiz-language');
        state.pendingStart = {
          name: 'Anonymous',
          language: languageSelect?.value || state.language
        };
        consentDialog?.showModal();
      });

      resumeButton?.addEventListener('click', async () => {
        if (!state.savedProgress) return;
        await applyLocale(state.savedProgress.language || state.language);
        restoreQuizProgress(state.savedProgress);
      });

      agreeButton?.addEventListener('click', (event) => {
        event.preventDefault();
        consentDialog?.close('agree');
        if (state.pendingStart) void startQuiz(state.pendingStart);
        state.pendingStart = null;
      });

      consentDialog?.addEventListener('close', () => {
        if (consentDialog.returnValue !== 'agree') {
          state.pendingStart = null;
        }
      });

      return;
    }

    if (state.status === 'quiz') {
      const question = state.questions[state.currentQuestionIndex];

      appElement.innerHTML = QuizScreen({
        question,
        current: state.currentQuestionIndex + 1,
        total: state.questions.length,
        selectedOption: state.selectedOption,
        showValidation: state.showValidation,
        isBookmarked: question ? state.bookmarks.has(question.id) : false,
        bookmarkCount: state.bookmarks.size
      });

      const answerInputs = appElement.querySelectorAll('input[name="answer"]');
      const nextButton = document.getElementById('next-question');
      const bookmarkButton = document.getElementById('bookmark-question');
      const endQuizButton = document.getElementById('end-quiz');
      const endQuizDialog = document.getElementById('end-quiz-dialog');
      const confirmEndQuizButton = document.getElementById('confirm-end-quiz');
      const statusMessage = appElement.querySelector('.status-message');

      answerInputs.forEach((input) => {
        input.addEventListener('change', (event) => {
          state.selectedOption = event.target.value;
          state.showValidation = false;

          if (nextButton) nextButton.disabled = false;
          if (statusMessage) statusMessage.textContent = t('quiz.savedProgress');
          saveQuizProgress();
        });
      });

      nextButton?.addEventListener('click', () => {
        recordAnswerAndMove();
      });

      bookmarkButton?.addEventListener('click', () => {
        toggleBookmark();
      });

      endQuizButton?.addEventListener('click', () => {
        endQuizDialog?.showModal();
      });

      confirmEndQuizButton?.addEventListener('click', (event) => {
        event.preventDefault();
        endQuizDialog?.close('end');
        endQuizEarly();
      });

      return;
    }

    if (state.status === 'review') {
      appElement.innerHTML = ReviewScreen({
        reviewItems: getReviewItems(),
        bookmarkedOnly: state.reviewMode === 'bookmarked'
      });

      const backButton = document.getElementById('back-to-results');
      const restartReviewButton = document.getElementById('restart-quiz-from-review');

      backButton?.addEventListener('click', () => {
        state.status = 'result';
        render();
      });

      restartReviewButton?.addEventListener('click', restartQuiz);
      return;
    }

    if (state.status === 'result' && state.result) {
      appElement.innerHTML = ResultScreen(state.result);
      const reviewAnswersButton = document.getElementById('review-answers');
      const reviewBookmarkedButton = document.getElementById('review-bookmarked');
      const restartButton = document.getElementById('restart-quiz');

      reviewAnswersButton?.addEventListener('click', () => viewReview(false));
      reviewBookmarkedButton?.addEventListener('click', () => viewReview(true));
      restartButton?.addEventListener('click', restartQuiz);
    }
  }

  function storageGet(key, fallbackValue = '') {
    try {
      const value = localStorage.getItem(key);
      return value ?? fallbackValue;
    } catch {
      return memoryStorage.has(key) ? memoryStorage.get(key) : fallbackValue;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      memoryStorage.set(key, String(value));
    }
  }

  function storageGetJSON(key, fallbackValue) {
    const rawValue = storageGet(key, null);
    if (!rawValue) return fallbackValue;
    try {
      return JSON.parse(rawValue);
    } catch {
      return fallbackValue;
    }
  }

  function storageSetJSON(key, value) {
    storageSet(key, JSON.stringify(value));
  }
})();
