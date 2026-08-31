"use client";

import { useCallback } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { exportStudentsCSV, exportSeriesCSV, exportOccurrencesCSV } from '@/lib/csv';

export default function ExportModal() {
  const { state, dispatch } = useCalendar();

  const handleExport = useCallback(() => {
    // Create CSV files
    const studentsCSV = exportStudentsCSV(state.students);
    const seriesCSV = exportSeriesCSV(state.series);
    const occurrencesCSV = exportOccurrencesCSV(state.occurrences);

    // Download students.csv
    const link1 = document.createElement('a');
    link1.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(studentsCSV);
    link1.download = 'students.csv';
    link1.click();

    // Download series.csv
    setTimeout(() => {
      const link2 = document.createElement('a');
      link2.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(seriesCSV);
      link2.download = 'series.csv';
      link2.click();
    }, 100);

    // Download occurrences.csv
    setTimeout(() => {
      const link3 = document.createElement('a');
      link3.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(occurrencesCSV);
      link3.download = 'occurrences.csv';
      link3.click();
    }, 200);

    // Close modal
    dispatch({ type: 'TOGGLE_EXPORT_MODAL' });
  }, [state.students, state.series, state.occurrences, dispatch]);

  const handleClose = useCallback(() => {
    dispatch({ type: 'TOGGLE_EXPORT_MODAL' });
  }, [dispatch]);

  return (
    <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
      <div className="modal" style={{ maxWidth: '400px' }}>
        <div className="modal-header">
          <h2>Экспорт данных</h2>
          <button className="modal-close" onClick={handleClose}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <p>Будут загружены 3 файла:</p>
          <ul style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginLeft: '16px', marginBottom: '12px' }}>
            <li>students.csv — {state.students.length} учеников</li>
            <li>series.csv — {state.series.length} серий</li>
            <li>occurrences.csv — {state.occurrences.length} занятий</li>
          </ul>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleClose}>Отмена</button>
          <button className="btn btn-primary" onClick={handleExport}>Экспортировать</button>
        </div>
      </div>
    </div>
  );
}
