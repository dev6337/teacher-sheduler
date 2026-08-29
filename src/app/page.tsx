"use client";

import { CalendarProvider, useCalendar } from '@/store/CalendarContext';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import Calendar from '@/components/Calendar';
import ErrorBanner from '@/components/ErrorBanner';

function AppContent() {
  const { isLoaded, error, dismissError } = useCalendar();

  if (!isLoaded) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span>Загрузка календаря...</span>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="main-container">
        <Sidebar />
        <Calendar />
      </div>
      {error && <ErrorBanner error={error} onDismiss={dismissError} />}
    </>
  );
}

export default function Home() {
  return (
    <CalendarProvider>
      <AppContent />
    </CalendarProvider>
  );
}
