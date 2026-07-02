export function QuestionCard({ question, selectedOption }) {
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
