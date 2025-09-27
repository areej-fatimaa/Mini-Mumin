import { useState } from 'react';
import { motion } from 'framer-motion';
import styles from './styles.module.css';

export default function WordTest({ questions, onComplete }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');

  if (!questions || questions.length === 0) {
    return <div>No questions available</div>;
  }

  const currentQ = questions[currentQuestion];

  const handleAnswer = (option) => {
    if (option === currentQ.correct) {
      setScore(score + 1);
      setFeedback('Correct!');
    } else {
      setFeedback(`Incorrect. The answer was ${currentQ.correct}.`);
    }
    setTimeout(() => {
      setFeedback('');
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        onComplete(score + (option === currentQ.correct ? 1 : 0));
      }
    }, 1500);
  };

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <p className={styles.question}>{currentQ.question}</p>
      <div className={styles.word}>{currentQ.word} ({currentQ.meaning})</div>
      <div className={styles.options}>
        {currentQ.options.map((option, idx) => (
          <button
            key={idx}
            className={styles.optionButton}
            onClick={() => handleAnswer(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {feedback && <p className={styles.feedback}>{feedback}</p>}
      <p className={styles.score}>Score: {score}</p>
    </motion.div>
  );
}