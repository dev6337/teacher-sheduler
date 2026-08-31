import type { Student, RecurrenceSeries, LessonOccurrence, Contact } from '@/types/calendar';

/** Parse CSV string to array of records */
function parseCSV(csv: string): string[][] {
  const lines = csv.split('\n').filter(l => l.trim());
  return lines.map(line => {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        inQuotes = !inQuotes;
      } else if (c === ',' && !inQuotes) {
        fields.push(current.trim());
        current = '';
      } else {
        current += c;
      }
    }
    fields.push(current.trim());
    return fields;
  });
}

/** Escape CSV field */
function escapeCSV(s: string | null | undefined): string {
  if (!s) return '';
  return s.includes(',') || s.includes('"') || s.includes('\n')
    ? `"${s.replace(/"/g, '""')}"` 
    : s;
}

export function exportStudentsCSV(students: Student[]): string {
  const header = ['id', 'name', 'grade', 'subject', 'color', 'contacts'].join(',');
  const rows = students.map(s => 
    [s.id, escapeCSV(s.name), escapeCSV(s.grade), escapeCSV(s.subject), s.color, escapeCSV(JSON.stringify(s.contacts))]
      .map(escapeCSV)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

export function importStudentsCSV(csv: string): Student[] {
  const records = parseCSV(csv);
  if (records.length < 2) return [];
  const header = records[0];
  const students: Student[] = [];
  for (let i = 1; i < records.length; i++) {
    const r = records[i];
    const idIdx = header.indexOf('id');
    const nameIdx = header.indexOf('name');
    const gradeIdx = header.indexOf('grade');
    const subjectIdx = header.indexOf('subject');
    const colorIdx = header.indexOf('color');
    const contactsIdx = header.indexOf('contacts');
    
    if (idIdx < 0 || nameIdx < 0) continue;
    
    try {
      students.push({
        id: r[idIdx] as any,
        name: r[nameIdx],
        grade: r[gradeIdx] || '',
        subject: r[subjectIdx] || '',
        color: (r[colorIdx] || 'indigo') as any,
        contacts: contactsIdx >= 0 && r[contactsIdx] ? JSON.parse(r[contactsIdx]) : [],
        createdAt: new Date().toISOString(),
      });
    } catch {
      console.warn('Failed to parse student row:', r);
    }
  }
  return students;
}

export function exportSeriesCSV(series: RecurrenceSeries[]): string {
  const header = ['id', 'studentId', 'dayOfWeek', 'startDate', 'endDate', 'time', 'durationMinutes', 'topic', 'format'].join(',');
  const rows = series.map(s => 
    [s.id, s.studentId, s.dayOfWeek, s.startDate, s.endDate || '', s.time, s.durationMinutes, escapeCSV(s.topic), s.format]
      .map(x => escapeCSV(x as any))
      .join(',')
  );
  return [header, ...rows].join('\n');
}

export function importSeriesCSV(csv: string): RecurrenceSeries[] {
  const records = parseCSV(csv);
  if (records.length < 2) return [];
  const header = records[0];
  const series: RecurrenceSeries[] = [];
  for (let i = 1; i < records.length; i++) {
    const r = records[i];
    const idIdx = header.indexOf('id');
    const studentIdIdx = header.indexOf('studentId');
    const dayOfWeekIdx = header.indexOf('dayOfWeek');
    const startDateIdx = header.indexOf('startDate');
    const endDateIdx = header.indexOf('endDate');
    const timeIdx = header.indexOf('time');
    const durationMinutesIdx = header.indexOf('durationMinutes');
    const topicIdx = header.indexOf('topic');
    const formatIdx = header.indexOf('format');
    
    if (idIdx < 0 || studentIdIdx < 0) continue;
    
    try {
      series.push({
        id: r[idIdx] as any,
        studentId: r[studentIdIdx] as any,
        dayOfWeek: parseInt(r[dayOfWeekIdx]) as any,
        startDate: r[startDateIdx],
        endDate: r[endDateIdx] || '',
        time: r[timeIdx],
        durationMinutes: parseInt(r[durationMinutesIdx]),
        topic: r[topicIdx] || undefined,
        format: (r[formatIdx] || 'online') as any,
        status: 'active' as const,
        createdAt: new Date().toISOString(),
      });
    } catch {
      console.warn('Failed to parse series row:', r);
    }
  }
  return series;
}

export function exportOccurrencesCSV(occurrences: LessonOccurrence[]): string {
  const header = ['id', 'seriesId', 'studentId', 'date', 'time', 'durationMinutes', 'topic', 'format', 'status'].join(',');
  const rows = occurrences.map(o => 
    [o.id, o.seriesId || '', o.studentId, o.date, o.time, o.durationMinutes, escapeCSV(o.topic), o.format, o.status]
      .map(x => escapeCSV(x as any))
      .join(',')
  );
  return [header, ...rows].join('\n');
}

export function importOccurrencesCSV(csv: string): LessonOccurrence[] {
  const records = parseCSV(csv);
  if (records.length < 2) return [];
  const header = records[0];
  const occurrences: LessonOccurrence[] = [];
  for (let i = 1; i < records.length; i++) {
    const r = records[i];
    const idIdx = header.indexOf('id');
    const seriesIdIdx = header.indexOf('seriesId');
    const studentIdIdx = header.indexOf('studentId');
    const dateIdx = header.indexOf('date');
    const timeIdx = header.indexOf('time');
    const durationMinutesIdx = header.indexOf('durationMinutes');
    const topicIdx = header.indexOf('topic');
    const formatIdx = header.indexOf('format');
    const statusIdx = header.indexOf('status');
    
    if (idIdx < 0 || studentIdIdx < 0) continue;
    
    try {
      occurrences.push({
        id: r[idIdx] as any,
        seriesId: (r[seriesIdIdx] || undefined) as any,
        studentId: r[studentIdIdx] as any,
        date: r[dateIdx],
        time: r[timeIdx],
        durationMinutes: parseInt(r[durationMinutesIdx]),
        topic: r[topicIdx] || undefined,
        format: (r[formatIdx] || 'online') as any,
        status: (r[statusIdx] || 'scheduled') as any,
        createdAt: new Date().toISOString(),
      });
    } catch {
      console.warn('Failed to parse occurrence row:', r);
    }
  }
  return occurrences;
}
