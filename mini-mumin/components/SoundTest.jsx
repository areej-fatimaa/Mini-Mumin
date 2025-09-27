import { useState } from 'react';
import { motion } from 'framer-motion';
import styles from './styles.module.css';
import { SpeakerWaveIcon } from '@heroicons/react/24/outline';

export default function SoundTest({ questions, onComplete, playAudio }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [shuffledOptions, setShuffledOptions] = useState([]);

  const currentQ = questions[currentQuestion];

  useEffect(() => {
    // Shuffle options whenever the question changes
    const shuffled = [...currentQ.options].sort(() => Math.random() - 0.5);
    setShuffledOptions(shuffled);
  }, [currentQuestion]);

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
      <p className={styles.question}>{currentQ.question} <button
        className={styles.playButton}
        onClick={() => playAudio(currentQ.audio)}
      >
        <SpeakerWaveIcon className="w-8 h-8 text-large" />
      </button></p>
      
      <div className={styles.options}>
        {shuffledOptions.map((option, idx) => (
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