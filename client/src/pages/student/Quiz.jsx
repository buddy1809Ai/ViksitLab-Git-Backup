import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import QuizCard from '../../components/quiz/QuizCard';

const Quiz = () => {
  const params = new URLSearchParams(window.location.search);
  const labId = params.get('id') || 'newton';

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);

  const questionsList = [
    {
      question: "If the net force acting on a cart is doubled while its mass is kept constant, what happens to its acceleration?",
      options: [
        "It is halved.",
        "It remains the same.",
        "It is doubled.",
        "It is quadrupled."
      ],
      correctIdx: 2
    },
    {
      question: "What is the acceleration of a 2.0 kg cart when subjected to a constant net force of 8.0 N?",
      options: [
        "0.25 m/s²",
        "4.0 m/s²",
        "16.0 m/s²",
        "10.0 m/s²"
      ],
      correctIdx: 1
    },
    {
      question: "In the absence of friction, what force is required to keep a cart moving at a constant speed?",
      options: [
        "A force equal to its weight.",
        "Zero force.",
        "A force proportional to its velocity.",
        "A constant force greater than gravity."
      ],
      correctIdx: 1
    }
  ];

  const handleSelectAnswer = (idx) => {
    setSelectedAnswer(idx);
  };

  const handleNext = () => {
    const isCorrect = selectedAnswer === questionsList[currentIdx].correctIdx;
    const nextCorrectCount = isCorrect ? correctCount + 1 : correctCount;

    if (currentIdx + 1 < questionsList.length) {
      setCorrectCount(nextCorrectCount);
      setCurrentIdx(currentIdx + 1);
      setSelectedAnswer(null);
    } else {
      const finalScore = Math.round((nextCorrectCount / questionsList.length) * 100);
      window.location.href = `/student/result?score=${finalScore}&correct=${nextCorrectCount}&total=${questionsList.length}&id=${labId}`;
    }
  };

  return (
    <div className="quiz-page-layout">
      <Navbar />
      <div className="quiz-page-container">
        <header className="quiz-header-section">
          <h2>Lab Assessment: Newton's Laws</h2>
          <span className="question-progress">Question {currentIdx + 1} of {questionsList.length}</span>
        </header>

        <div className="quiz-card-wrapper">
          <QuizCard 
            question={questionsList[currentIdx].question}
            options={questionsList[currentIdx].options}
            selectedAnswer={selectedAnswer}
            onSelectAnswer={handleSelectAnswer}
            onNext={handleNext}
            isLastQuestion={currentIdx + 1 === questionsList.length}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Quiz;
