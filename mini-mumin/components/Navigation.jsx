import styles from './styles.module.css';


export default function Navigation({
  canGoBack,
  canGoForward,
  onPrevious,
  onNext,
}) {
  return (
    <div className={styles.navigation}>
      <button
        className={styles.navButton}
        onClick={onPrevious}
        disabled={!canGoBack}
      >
        Previous
      </button>
      <button
        className={styles.navButton}
        onClick={onNext}
        disabled={!canGoForward}
      >
        Next
      </button>
    </div>
  );
}