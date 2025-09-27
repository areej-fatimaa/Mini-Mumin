import styles from './styles.module.css';


export default function Progress({ completedCount, totalCount }) {
  if (completedCount > totalCount) {
    throw new Error("Completed count cannot be greater than total count");
  }

  return (
    <div className={styles.progress}>
      Progress: {completedCount}/{totalCount} letters
    </div>
  );
}