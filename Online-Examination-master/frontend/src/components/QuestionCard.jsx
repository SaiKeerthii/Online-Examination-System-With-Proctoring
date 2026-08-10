export default function QuestionCard({ question, index, selected, onSelect, disabled }) {
  return (
    <article className="question-card">
      <h3 className="question-text">
        <span className="q-num">Q{index + 1}.</span> {question.text}
        <span className="q-marks">{question.marks} marks</span>
      </h3>
      <ul className="options-list">
        {question.options.map((opt, i) => (
          <li key={i}>
            <label className={`option ${selected === i ? 'option-selected' : ''}`}>
              <input
                type="radio"
                name={question.id}
                checked={selected === i}
                disabled={disabled}
                onChange={() => onSelect(question.id, i)}
              />
              <span>{opt}</span>
            </label>
          </li>
        ))}
      </ul>
    </article>
  )
}
