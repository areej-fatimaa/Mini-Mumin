import styles from './styles.module.css';

export default function TestSelector({ onSelect }) {
  return (
    <div className={styles.card}>
      <p>Choose a test to start:</p>
      <button
        className={styles.testButton}
        onClick={() => onSelect('sound')}
      >
        Test 1: Match Letter to Sound
      </button>
      <button
        className={styles.testButton}
        onClick={() => onSelect('word')}
      >
        Test 2: Match Letter to Word
      </button>
      <button
        className={styles.testButton}
        onClick={() => onSelect('spell')}
      >
        Test 3: Spell a Word
      </button>
    </div>
  );
}