"use client";

import { useCallback, useState } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { importStudentsCSV, importSeriesCSV, importOccurrencesCSV } from '@/lib/csv';
import type { Student, RecurrenceSeries, LessonOccurrence } from '@/types/calendar';

export default function ImportModal() {
  const { dispatch } = useCalendar();
  const [toast, setToast] = useState<{ message: string; show: boolean; type: 'error' | 'success' }>({ message: '', show: false, type: 'success' });
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<{ students: Student[]; series: RecurrenceSeries[]; occurrences: LessonOccurrence[] } | null>(null);

  const handleClose = useCallback(() => {
    dispatch({ type: 'TOGGLE_IMPORT_MODAL' });
    setPreview(null);
  }, [dispatch]);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files) return;

    try {
      setIsLoading(true);
      const fileMap = new Map<string, File>();
      for (let i = 0; i < files.length; i++) {
        fileMap.set(files[i].name, files[i]);
      }

      const studentsFile = fileMap.get('students.csv');
      const seriesFile = fileMap.get('series.csv');
      const occurrencesFile = fileMap.get('occurrences.csv');

      if (!studentsFile || !seriesFile || !occurrencesFile) {
        setToast({ message: 'Нужны все 3 файла: students.csv, series.csv, occurrences.csv', show: true, type: 'error' });
        setIsLoading(false);
        return;
      }

      const [studentsText, seriesText, occurrencesText] = await Promise.all([
        studentsFile.text(),
        seriesFile.text(),
        occurrencesFile.text(),
      ]);

      const students = importStudentsCSV(studentsText);
      const series = importSeriesCSV(seriesText);
      const occurrences = importOccurrencesCSV(occurrencesText);

      setPreview({ students, series, occurrences });
      setIsLoading(false);
    } catch (err) {
      setToast({ message: `Ошибка: ${err instanceof Error ? err.message : 'неизвестная ошибка'}`, show: true, type: 'error' });
      setIsLoading(false);
    }
  }, []);

  const handleConfirmImport = useCallback(() => {
    if (!preview) return;

    dispatch({ type: 'RESTORE_STATE', payload: preview });
    dispatch({ type: 'TOGGLE_IMPORT_MODAL' });
    setPreview(null);
    setToast({ message: 'Данные импортированы', show: true, type: 'success' });
  }, [dispatch, preview]);

  return (
    <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget && !preview) handleClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <h2>Импорт данных</h2>
          <button className="modal-close" onClick={handleClose} disabled={isLoading}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          {!preview ? (
            <>
              <p style={{ fontSize: '13px', marginBottom: '12px' }}>
                Загрузите 3 файла, экспортированные ранее.
              </p>
              <div
                style={{
                  border: '2px dashed var(--line-primary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="file"
                  multiple
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={isLoading}
                  style={{ display: 'none' }}
                  id="csv-upload"
                />
                <label htmlFor="csv-upload" style={{ cursor: 'pointer', display: 'block' }}>
                  {isLoading ? 'Обработка...' : 'Нажмите, чтобы выбрать файлы'}
                </label>
              </div>
            </>
          ) : (
            <>
              <p style={{ fontSize: '13px', marginBottom: '12px', fontWeight: '500' }}>
                Подтвердите импорт данных:
              </p>
              <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '13px', color: 'var(--ink-secondary)' }}>
                <div>✓ Учеников: {preview.students.length}</div>
                <div>✓ Серий: {preview.series.length}</div>
                <div>✓ Занятий: {preview.occurrences.length}</div>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--error)', marginTop: '12px' }}>
                ⚠️ Все текущие данные будут заменены!
              </p>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleClose} disabled={isLoading}>
            {preview ? 'Отмена' : 'Закрыть'}
          </button>
          {preview && (
            <button className="btn btn-primary" onClick={handleConfirmImport} disabled={isLoading}>
              Подтвердить
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
