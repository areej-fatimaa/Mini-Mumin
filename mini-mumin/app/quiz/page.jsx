'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import qaidaData from '../../data/qaida.json';
import TestSelector from '../../components/TestSelector';
import SoundTest from '../../components/SoundTest';
import WordTest from '../../components/WordTest';
import SpellTest from '../../components/SpellTest';
import styles from './quiz.module.css';

export default function Quiz() {
  const [testType, setTestType] = useState(null);
  const [testScore, setTestScore] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);

  const playAudio = async (text) => {
    console.log(`Attempting to play audio for: "${text}"`);
    try {
      if (!text) throw new Error('Text is empty');
      const url = `https://custom-rendering.onrender.com/tts/${encodeURIComponent(text)}`;
      console.log(`Fetch URL: ${url}`);
      const response = await fetch(url, { method: 'GET' });
      console.log(`Response status: ${response.status}, headers: ${response.headers.get('content-type')}`);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch audio: ${response.statusText}, ${errorText}`);
      }
      if (!response.headers.get('content-type').includes('audio/mpeg')) {
        throw new Error('Response is not an MP3');
      }
      const blob = await response.blob();
      console.log(`Blob size: ${blob.size} bytes, type: ${blob.type}`);
      if (blob.size === 0) throw new Error('Empty audio blob');
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.play()
        .then(() => console.log('Audio playback started'))
        .catch(err => console.error(`Autoplay error: ${err.message}`));
      audio.onended = () => {
        console.log('Audio ended, cleaning up');
        URL.revokeObjectURL(audioUrl);
      };
    } catch (error) {
      console.error(`Audio error: ${error.message}`);
    }
  };

  const generateQuestions = (type) => {
    let questions = [];
    if (type === 'sound') {
      questions = qaidaData
        .map(item =>
          item.variations.map(variation => ({
            question: 'Which letter makes this sound?',
            audio: variation.example_word,
            correct: item.letter,
            options: [
              item.letter,
              ...qaidaData
                .filter(i => i.letter !== item.letter)
                .slice(0, 3)
                .map(i => i.letter),
            ],
          }))
        )
        .flat()
        .slice(0, 5);
    } else if (type === 'word') {
      questions = qaidaData
        .map(item =>
          item.variations.map(variation => ({
            question: `Which letter starts "${variation.example_word}"?`,
            word: variation.example_word,
            meaning: variation.meaning,
            correct: item.letter,
            options: [
              item.letter,
              ...qaidaData
                .filter(i => i.letter !== item.letter)
                .slice(0, 3)
                .map(i => i.letter),
            ],
          }))
        )
        .flat()
        .slice(0, 5);
    } else if (type === 'spell') {
      questions = [
        { word: 'بَاب', correct: 'بَاب', letters: ['ب', 'ا', 'ب'] },
        { word: 'كَلب', correct: 'كَلب', letters: ['ك', 'ل', 'ب'] },
        { word: 'سَمك', correct: 'سَمك', letters: ['س', 'م', 'ك'] },
        { word: 'جَمل', correct: 'جَمل', letters: ['ج', 'م', 'ل'] },
        { word: 'نَجم', correct: 'نَجم', letters: ['ن', 'ج', 'م'] },
        { word: 'وَرد', correct: 'وَرد', letters: ['و', 'ر', 'د'] },
        { word: 'قَمر', correct: 'قَمر', letters: ['ق', 'م', 'ر'] },
        { word: 'شَمس', correct: 'شَمس', letters: ['ش', 'م', 'س'] },
        { word: 'عَين', correct: 'عَين', letters: ['ع', 'ي', 'ن'] },
        { word: 'طَير', correct: 'طَير', letters: ['ط', 'ي', 'ر'] },
        { word: 'زَهر', correct: 'زَهر', letters: ['ز', 'ه', 'ر'] },
        { word: 'حَجر', correct: 'حَجر', letters: ['ح', 'ج', 'ر'] },
        { word: 'فَيل', correct: 'فَيل', letters: ['ف', 'ي', 'ل'] },
        { word: 'دَفتر', correct: 'دَفتر', letters: ['د', 'ف', 'ت', 'ر'] },
        { word: 'مَدرسة', correct: 'مَدرسة', letters: ['م', 'د', 'ر', 'س', 'ة'] },
        { word: 'كِتاب', correct: 'كِتاب', letters: ['ك', 'ت', 'ا', 'ب'] },
        { word: 'قَلم', correct: 'قَلم', letters: ['ق', 'ل', 'م'] },
        { word: 'بَحر', correct: 'بَحر', letters: ['ب', 'ح', 'ر'] },
        { word: 'نَهر', correct: 'نَهر', letters: ['ن', 'ه', 'ر'] },
        { word: 'غَابة', correct: 'غَابة', letters: ['غ', 'ا', 'ب', 'ة'] },
      ].map(w => ({
        question: `Spell the word "${w.word}"`,
        correct: w.correct,
        letters: w.letters,
        options: [
          ...w.letters,
          ...qaidaData
            .filter(i => !w.letters.includes(i.letter))
            .slice(0, 2)
            .map(i => i.letter),
        ],
      }));
    }
    return questions;
  };

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (testType && isHydrated) {
      setIsLoadingQuestions(true);
      const newQuestions = generateQuestions(testType);
      setQuestions(newQuestions);
      setIsLoadingQuestions(false);
      setCurrentScore(0); // Reset score when starting new test
    }
  }, [testType, isHydrated]);

  const handleTestComplete = (score) => {
    setTestScore(score);
  };

  const handleTestSelect = (type) => {
    setTestType(type);
    setTestScore(null);
    setQuestions([]);
    setIsLoadingQuestions(false);
    setCurrentScore(0);
  };

  const handleBackToTests = () => {
    console.log('Back to Tests clicked, resetting state');
    setTestType(null);
    setTestScore(null);
    setQuestions([]);
    setIsLoadingQuestions(false);
    setCurrentScore(0);
  };

  const quitQuiz = () => {
    console.log('Quit Quiz clicked, current score:', currentScore);
    handleTestComplete(currentScore);
  };

  const updateScore = (isCorrect) => {
    if (isCorrect) {
      setCurrentScore(prev => prev + 1);
    }
  };

  if (!isHydrated) {
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>Arabic Qaida Tests</h1>
        <div>Loading...</div>
      </div>
    );
  }

  if (testScore !== null) {
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>Test Completed!</h1>
        <div className={styles.card}>
          <p>Your Score: {testScore}/5</p>
          <button className={styles.testButton} onClick={handleBackToTests}>
            Back to Tests
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Arabic Qaida Tests</h1>
      {!testType ? (
        <div>
          <TestSelector onSelect={handleTestSelect} />
          <Link href="/" className={styles.testButton}>
            Return
          </Link>
        </div>
      ) : isLoadingQuestions || questions.length === 0 ? (
        <div>Loading questions...</div>
      ) : (
        <div className={styles.testWrapper}>
          {testType === 'sound' ? (
            <SoundTest
              questions={questions}
              onComplete={handleTestComplete}
              playAudio={playAudio}
              quitQuiz={quitQuiz}
              updateScore={updateScore}
            />
          ) : testType === 'word' ? (
            <WordTest
              questions={questions}
              onComplete={handleTestComplete}
              quitQuiz={quitQuiz}
              updateScore={updateScore}
            />
          ) : (
            <SpellTest
              questions={questions}
              onComplete={handleTestComplete}
              quitQuiz={quitQuiz}
              updateScore={updateScore}
            />
          )}
          <button className={styles.quitButton} onClick={quitQuiz}>
            Quit
          </button>
        </div>
      )}
    </div>
  );
}