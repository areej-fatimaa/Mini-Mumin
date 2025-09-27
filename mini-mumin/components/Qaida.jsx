'use client';

import { useState, useEffect } from 'react';
import { useSwipeable } from 'react-swipeable';
import Link from 'next/link';
import qaidaData from '../data/qaida.json';
import LetterCard from './LetterCard';
import Navigation from './Navigation';
import Progress from './Progress';
import styles from '../app/page.module.css';

export default function Qaida() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [variationIndex, setVariationIndex] = useState(0);
  const [completedLetters, setCompletedLetters] = useState([]);
  const [hasPlayedGreeting, setHasPlayedGreeting] = useState(false);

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

  useEffect(() => {
    console.log('Clearing localStorage and resetting state');
    localStorage.removeItem('qaidaIndex');
    localStorage.removeItem('completedLetters');
    setCurrentIndex(0);
    setCompletedLetters([]);
    setHasPlayedGreeting(false);
  }, []);

  useEffect(() => {
    if (!hasPlayedGreeting) {
      console.log('Scheduling greeting playback');
      const timer = setTimeout(() => {
        playAudio('السلام عليكم ');
        setHasPlayedGreeting(true);
      });
      return () => {
        console.log('Cleaning up timer');
        clearTimeout(timer);
      };
    }
  }, [hasPlayedGreeting]);

  const handleNext = () => {
    if (variationIndex < qaidaData[currentIndex].variations.length - 1) {
      setVariationIndex(variationIndex + 1);
    } else if (currentIndex < qaidaData.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setVariationIndex(0);
    }
  };

  const handlePrevious = () => {
    if (variationIndex > 0) {
      setVariationIndex(variationIndex - 1);
    } else if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setVariationIndex(qaidaData[currentIndex - 1].variations.length - 1);
    }
  };

  const markComplete = async () => {
    const currentId = qaidaData[currentIndex].id;
  
    if (!completedLetters.includes(currentId)) {
      const newCompleted = [...completedLetters, currentId];
      setCompletedLetters(newCompleted);
  
      // Send progress to backend
      try {
        const response = await fetch('/api/qaida/mark-complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: 'user123', // replace with actual user ID from auth
            letterId: currentId,
          }),
        });
  
        if (!response.ok) throw new Error('Failed to save progress');
        console.log('Progress saved to DB!');
      } catch (err) {
        console.error(err);
      }
  
      playAudio('ما شاء الله بهت خوب');
    }
  };
  

  useEffect(() => {
    const currentId = qaidaData[currentIndex].id;
    console.log('Current letter:', { index: currentIndex, id: currentId, letter: qaidaData[currentIndex].letter });
    console.log('Completed letters:', completedLetters);
    console.log('Is completed:', completedLetters.includes(currentId));
  }, [currentIndex, completedLetters]);

  const handlers = useSwipeable({
    onSwipedLeft: () => handleNext(),
    onSwipedRight: () => handlePrevious(),
    trackMouse: true,
  });

  return (
    <div className={styles.container} {...handlers}>
      <h1 className={styles.title}>Arabic Qaida for Kids</h1>
      <LetterCard
        letterData={qaidaData[currentIndex]}
        variationIndex={variationIndex}
        setVariationIndex={setVariationIndex}
        completed={completedLetters.includes(qaidaData[currentIndex].id)}
        markComplete={markComplete}
      />
      <Navigation
        canGoBack={currentIndex > 0 || variationIndex > 0}
        canGoForward={
          currentIndex < qaidaData.length - 1 ||
          variationIndex < qaidaData[currentIndex].variations.length - 1
        }
        onPrevious={handlePrevious}
        onNext={handleNext}
      />
      <Progress
        completedCount={completedLetters.length}
        totalCount={qaidaData.length}
      />
      <Link href="/quiz" className={styles.quizLink}>
        Take the Tests!
      </Link>
    </div>
  );
}