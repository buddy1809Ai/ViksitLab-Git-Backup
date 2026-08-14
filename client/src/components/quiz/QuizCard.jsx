import React from 'react';
import Button from '../common/Button';

const QuizCard = ({ question, options = [], selectedAnswer, onSelectAnswer, onNext, isLastQuestion }) => {
  return (
    <div className="card quiz-card">
      <h3 className="quiz-question">{question}</h3>
      <div className="quiz-options">
        {options.map((option, idx) => (
          <div 
            key={idx} 
            className={`quiz-option ${selectedAnswer === idx ? 'selected' : ''}`}
            onClick={() => onSelectAnswer(idx)}
          >
            <span className="option-marker">{String.fromCharCode(65 + idx)}</span>
            <span className="option-text">{option}</span>
          </div>
        ))}
      </div>
      <div className="quiz-footer">
        <Button 
          variant="primary" 
          onClick={onNext} 
          disabled={selectedAnswer === null}
        >
          {isLastQuestion ? 'Submit Lab Report' : 'Next Step'}
        </Button>
      </div>
    </div>
  );
};

export default QuizCard;
