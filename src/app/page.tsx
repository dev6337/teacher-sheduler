"use client";

import { CalendarProvider } from '@/store/CalendarContext';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import Calendar from '@/components/Calendar';

export default function Home() {
  return (
    <CalendarProvider>
      <Header />
      <div className="main-container">
        <Sidebar />
        <Calendar />
      </div>
    </CalendarProvider>
  );
}
