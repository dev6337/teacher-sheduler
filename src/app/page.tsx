"use client";

import { useCallback } from 'react';
import Header from '@/components/Header';
import ScheduleFeed from '@/components/ScheduleFeed';
import StudentList from '@/components/StudentList';
import FAB from '@/components/FAB';
import AddLessonModal from '@/components/AddLessonModal';
import AddStudentModal from '@/components/AddStudentModal';
import { useCalendar } from '@/store/CalendarContext';

export default function Home() {
  const { state, dispatch } = useCalendar();

  const handleFabClick = useCallback((e: React.MouseEvent) => {
    if (state.activeView === 'schedule') {
      dispatch({ type: 'TOGGLE_ADD_LESSON_MODAL' });
    } else {
      dispatch({ type: 'TOGGLE_ADD_STUDENT_MODAL' });
    }
  }, [dispatch, state.activeView]);

  return (
    <>
      <Header />
      <main style={{
        maxWidth: '720px',
        margin: '0 auto',
        padding: '0 20px 120px',
      }}>
        {state.activeView === 'schedule' ? (
          <section className="view active" id="view-schedule">
            <ScheduleFeed />
          </section>
        ) : (
          <section className="view active" id="view-students">
            <StudentList />
          </section>
        )}
      </main>
      <FAB onClick={handleFabClick} />
      <AddLessonModal />
      <AddStudentModal />
    </>
  );
}
