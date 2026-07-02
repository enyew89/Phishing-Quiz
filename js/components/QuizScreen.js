import { QuestionCard } from './QuestionCard.js';

export function QuizScreen({
  question,
  current,
  total,
  selectedOption,
  showValidation
}) {
  const progress = Math.round((current / total) * 100);
  const buttonText = current === total ? 'Finish Quiz' : 'Next';

  return `
    <section class="card" aria-labelledby="quiz-title">
      <h2 id="quiz-title" class="card-title">Cybersecurity Quiz</h2>
      <div class="meta-grid">
        <span class="progress-text">Question ${current} of ${total}</span>
        <div class="progress-track" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100" aria-label="Quiz progress">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
      </div>

      ${QuestionCard({ question, selectedOption })}

      <div class="button-row" style="margin-top: 1rem;">
        <button id="next-question" class="button button-primary" type="button" ${selectedOption ? '' : 'disabled'}>${buttonText}</button>
        <button id="end-quiz" class="button button-secondary" type="button">End Quiz</button>
      </div>

      <p class="status-message" role="alert">${showValidation ? 'Please select an answer to continue.' : ''}</p>

      <dialog id="end-quiz-dialog" class="consent-dialog" aria-labelledby="end-quiz-title">
        <form method="dialog" class="consent-content">
          <h3 id="end-quiz-title" class="card-title" style="font-size: 1.2rem; margin-bottom: 0.6rem;">End Quiz Early?</h3>
          <p class="card-subtitle" style="margin-bottom: 0.8rem;">
            You can finish now and see your score based on answered questions.
          </p>
          <div class="button-row">
            <button id="confirm-end-quiz" class="button button-primary" value="end">End Quiz</button>
            <button class="button button-secondary" value="cancel">Continue Quiz</button>
          </div>
        </form>
      </dialog>
    </section>
  `;
}
