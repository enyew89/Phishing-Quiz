export function WelcomeScreen({
  quizTitle,
  defaultName,
  lastResult,
  selectedLanguage
}) {
  const safeName = defaultName || '';
  const safeLanguage = selectedLanguage || 'en';

  return `
    <section class="card" aria-labelledby="welcome-title">
      <h2 id="welcome-title" class="card-title">${quizTitle}</h2>
      <p class="card-subtitle">Test your readiness against phishing and social engineering risks.</p>

      <form id="welcome-form" novalidate>
        <div class="form-row">
          <label class="label" for="quiz-language">Language</label>
          <select class="input" id="quiz-language" name="language" aria-label="Choose quiz language">
            <option value="en" ${safeLanguage === 'en' ? 'selected' : ''}>English</option>
            <option value="am" ${safeLanguage === 'am' ? 'selected' : ''}>አማርኛ</option>
            <option value="ar" ${safeLanguage === 'ar' ? 'selected' : ''}>العربية</option>
          </select>
        </div>

        <div class="form-row">
          <label class="label" for="user-name">Your name (optional)</label>
          <input class="input" id="user-name" name="userName" type="text" maxlength="50" placeholder="Enter your name" value="${safeName}" />
        </div>

        <div class="button-row">
          <button class="button button-primary" type="submit">Start Quiz</button>
          <button class="button button-secondary" type="button" id="continue-anonymous">Continue Anonymously</button>
        </div>
      </form>

      ${lastResult ? `
        <aside class="last-result" aria-label="Last quiz result">
          <strong>Last Result:</strong>
          ${lastResult.name} scored ${lastResult.score}% (${lastResult.level}) on ${new Date(lastResult.date).toLocaleString()}.
        </aside>
      ` : ''}

      <dialog id="consent-dialog" class="consent-dialog" aria-labelledby="consent-title">
        <form method="dialog" class="consent-content">
          <h3 id="consent-title" class="card-title" style="font-size: 1.2rem; margin-bottom: 0.6rem;">Data Consent</h3>
          <p class="card-subtitle" style="margin-bottom: 0.8rem;">
            By continuing, you agree that your name (if provided) and quiz score will be saved for research purposes.
          </p>
          <div class="button-row">
            <button id="agree-consent" class="button button-primary" value="agree">I Agree</button>
            <button class="button button-secondary" value="cancel">Cancel</button>
          </div>
        </form>
      </dialog>
    </section>
  `;
}
