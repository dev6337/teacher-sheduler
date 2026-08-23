"use client";

import type { CalendarError } from '@/types/calendar';
import { useEffect, type MouseEvent } from 'react';

interface ErrorBannerProps {
  error: CalendarError;
  onDismiss: () => void;
}

const ICONS = {
  CONFLICT: '⚠️',
  UNSCHEDULE_NOT_FOUND: '❌',
} as const;

const MESSAGES = {
  CONFLICT: 'Невозможно переместить: на этом времени уже есть урок',
  UNSCHEDULE_NOT_FOUND: 'Урок не найден',
} as const;

export default function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const icon = ICONS[error.type] || '⚠️';
  const message = error.type === 'CONFLICT' ? error.message : MESSAGES[error.type];

  const handleDismiss = (e: MouseEvent) => {
    e.preventDefault();
    onDismiss();
  };

  return (
    <div className="error-banner" role="alert" aria-live="assertive">
      <span>{icon}</span>
      <span>{message}</span>
      <button
        className="error-banner-dismiss"
        onClick={handleDismiss}
        aria-label="Закрыть"
      >
        ×
      </button>
    </div>
  );
}
