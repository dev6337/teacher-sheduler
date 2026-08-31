"use client";

import { useCallback } from 'react';
import Header from '@/components/Header';
import ScheduleFeed from '@/components/ScheduleFeed';
import StudentList from '@/components/StudentList';
import FAB from '@/components/FAB';
import AddLessonModal from '@/components/AddLessonModal';
import AddStudentModal from '@/components/AddStudentModal';
import AddSeriesModal from '@/components/AddSeriesModal';
import SeriesListModal from '@/components/SeriesListModal';
import ExportModal from '@/components/ExportModal';
import ImportModal from '@/components/ImportModal';
import { useCalendar } from '@/store/CalendarContext';

export default function Home() {
  const { state, dispatch } = useCalendar();

  const handleFabClick = useCallback((e: React.MouseEvent) => {
    dispatch({ type: state.activeView === 'schedule' ? 'TOGGLE_LESSON_MODAL' : 'TOGGLE_STUDENT_MODAL' });
  }, [dispatch, state.activeView]);

  return (
    <>
      <Header />
      <main className="main-content">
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
      {state.showAddSeriesModal && <AddSeriesModal />}
      {state.showSeriesListModal && <SeriesListModal onClose={() => dispatch({ type: 'TOGGLE_SERIES_LIST_MODAL' })} />}
      {state.showExportModal && <ExportModal />}
      {state.showImportModal && <ImportModal />}
    </>
  );
}
