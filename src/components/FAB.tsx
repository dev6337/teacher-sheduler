"use client";

import styles from './FAB.module.css';
import AddStudentModal from './AddStudentModal';
interface FABProps {
  onClick: (e: React.MouseEvent) => void;
}

export default function FAB({ onClick }: FABProps) {
  return (
    <button className={styles.fab} onClick={onClick} aria-label="Добавить">
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
      </svg>
    </button>
  );
}
