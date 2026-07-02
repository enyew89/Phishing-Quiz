export function ResultScreen({ name, score, level, recommendation }) {
  const levelClass =
    level === 'High Awareness'
      ? 'level-high'
      : level === 'Moderate Awareness'
      ? 'level-moderate'
      : 'level-low';

  return `
    <section class="card" aria-labelledby="result-title">
      <h2 id="result-title" class="card-title">Quiz Results</h2>
      <p class="card-subtitle">Great effort! Here is your cybersecurity awareness summary.</p>

      <div class="result-summary">
        <div><strong>Name:</strong> ${name}</div>
        <div><strong>Score:</strong> ${score}%</div>
        <div>
          <strong>Awareness Level:</strong>
          <span class="result-chip ${levelClass}">${level}</span>
        </div>
        <div><strong>Recommendation:</strong> ${recommendation}</div>
      </div>

      <div class="button-row">
        <button id="restart-quiz" class="button button-primary" type="button">Restart Quiz</button>
      </div>
    </section>
  `;
}
