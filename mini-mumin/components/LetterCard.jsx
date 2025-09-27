'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styles from './styles.module.css';

export default function LetterCard({
  letterData,
  variationIndex,
  setVariationIndex,
  completed,
  markComplete,
}) {
  const currentVariation = letterData.variations[variationIndex];
  const [letterAudioUrl, setLetterAudioUrl] = useState(null);

  const fetchAudio = async (text) => {
    try {
      if (!text) throw new Error('Text is empty for letter form');
      console.log(`Fetching letter form audio for: "${text}"`);
      const url = `https://custom-rendering.onrender.com/tts/${encodeURIComponent(text)}`;
      console.log(`Fetch URL: ${url}`);
      const response = await fetch(url, { method: 'GET' });
      console.log(`Response status: ${response.status}, headers: ${response.headers.get('content-type')}`);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch audio: ${response.statusText}, ${errorText}`);
      }
      if (!response.headers.get('content-type').includes('audio/mpeg')) {
        throw new Error('Response is not an MP3 for letter form');
      }
      const audioBlob = await response.blob();
      console.log(`Blob size: ${audioBlob.size} bytes, type: ${audioBlob.type} for letter form`);
      if (audioBlob.size === 0) throw new Error('Empty audio blob for letter form');
      const urlBlob = URL.createObjectURL(audioBlob);
      setLetterAudioUrl(urlBlob);
      return () => URL.revokeObjectURL(urlBlob);
    } catch (error) {
      console.error('Error fetching letter form audio:', error.message);
      return null;
    }
  };

  useEffect(() => {
    console.log('Current variation:', {
      form: currentVariation.form,
      example_word: currentVariation.example_word,
      meaning: currentVariation.meaning,
    });
    console.log(`Preparing to fetch letter form: "${currentVariation.form}"`);
    fetchAudio(currentVariation.form);
  }, [variationIndex, letterData.id, currentVariation.form]);

  const playAudio = () => {
    console.log(`Attempting to play letter form audio, URL: ${letterAudioUrl}`);
    if (letterAudioUrl) {
      try {
        const audio = new Audio(letterAudioUrl);
        audio.play()
          .then(() => console.log('Playback started for letter form'))
          .catch(err => console.error('Playback failed for letter form:', err.message));
      } catch (err) {
        console.error('Error creating Audio for letter form:', err.message);
      }
    } else {
      console.log('Letter form audio URL not set. Fetching...');
      const text = currentVariation.form;
      if (!text) {
        console.error('No text to fetch for letter form');
        return;
      }
      fetchAudio(text).then(cleanup => {
        if (letterAudioUrl) {
          try {
            const audio = new Audio(letterAudioUrl);
            audio.play()
              .then(() => console.log('Playback started after fetch for letter form'))
              .catch(err => console.error('Playback failed after fetch for letter form:', err.message));
          } catch (err) {
            console.error('Error creating Audio after fetch for letter form:', err.message);
          }
        } else {
          console.error('Retry URL still null for letter form');
        }
        if (cleanup) cleanup();
      });
    }
  };

  useEffect(() => {
    return () => {
      if (letterAudioUrl) URL.revokeObjectURL(letterAudioUrl);
    };
  }, [letterAudioUrl]);

  return (
    <motion.div
      className={styles.card}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className={styles.letter}>{letterData.letter}</div>
      <div className={styles.example}>{currentVariation.form}</div>
      <div className={styles.diacritic}>{currentVariation.diacritic}</div>
      <div className={styles.pronunciation}>{currentVariation.pronunciation}</div>
      <div className={styles.exampleWord}>
        {currentVariation.example_word} ({currentVariation.meaning})
      </div>
      <div className={styles.variationTabs}>
        {letterData.variations.map((variation, idx) => (
          <button
            key={idx}
            className={`${styles.variationButton} ${variationIndex === idx ? styles.active : ''}`}
            onClick={() => setVariationIndex(idx)}
          >
            {variation.diacritic || 'None'}
          </button>
        ))}
      </div>
      <button className={styles.playButton} onClick={playAudio}>
        Play Letter
      </button>
      <button
        className={styles.completeButton}
        onClick={markComplete}
        disabled={completed}
      >
        {completed ? 'Learned!' : 'Mark as Learned'}
      </button>
    </motion.div>
  );
}