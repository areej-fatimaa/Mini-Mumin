'use client';

import { useState } from 'react';
import styles from './styles.module.css';

export default function SpellTest({ questions, onComplete, updateScore }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedLetters, setSelectedLetters] = useState([]);

  const stripDiacritics = (text) => {
    return text.replace(/[\u064B-\u065F\u0670]/g, '');
  };

  const handleLetterSelect = (letter) => {
    setSelectedLetters([...selectedLetters, letter]);
  };

  const handleAnswer = () => {
    const userAnswer = selectedLetters.join('');
    const correctAnswer = stripDiacritics(questions[currentQuestion].correct);
    const userAnswerNormalized = stripDiacritics(userAnswer);
    const isCorrect = userAnswerNormalized === correctAnswer;

    updateScore(isCorrect);
    setSelectedLetters([]); // Reset for next question

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      onComplete(isCorrect ? 1 : 0);
    }
  };

  return (
    <div className={styles.container}>
      <h2>{questions[currentQuestion].question}</h2>
      <div className={styles.selectedLetters}>
        {selectedLetters.join(' ')}
      </div>
      <div className={styles.options}>
        {questions[currentQuestion].options.map((option, idx) => (
          <button
            key={idx}
            className={styles.optionButton}
            onClick={() => handleLetterSelect(option)}
            disabled={selectedLetters.length >= questions[currentQuestion].letters.length}
          >
            {option}
          </button>
        ))}
      </div>
      <button
        className={styles.submitButton}
        onClick={handleAnswer}
        disabled={selectedLetters.length !== questions[currentQuestion].letters.length}
      >
        Submit
      </button>
    </div>
  );
}