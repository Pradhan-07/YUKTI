import { initialStudyData } from '../data';
import type { Batch, PracticeTest, StudyLecture } from '../types';

export function getLecturesForBatch(batch: Batch): StudyLecture[] {
  const seeded = initialStudyData.lectures.filter((l) => l.batchId === batch.id);
  if (seeded.length > 0) return seeded;

  const generated: StudyLecture[] = [];
  const leadName = batch.weeklySchedule.thisWeek[0]?.educator ?? batch.instituteName;

  batch.syllabus.forEach((subj, sIdx) => {
    subj.chapters.forEach((ch, cIdx) => {
      ch.topics.forEach((topic, tIdx) => {
        const isFirst = sIdx === 0 && cIdx === 0 && tIdx === 0;
        generated.push({
          id: `${batch.id}-lec-${sIdx}-${cIdx}-${tIdx}`,
          batchId: batch.id,
          subject: subj.subject,
          chapterTitle: ch.title,
          title: `${topic} — Concept & PYQ Walkthrough`,
          educator: leadName,
          duration: '1h 10m',
          durationMinutes: 70,
          dateLabel: isFirst ? 'Today' : `Day ${generated.length + 1}`,
          timeLabel: isFirst ? '06:30 PM' : undefined,
          isToday: isFirst,
          hasNotesPdf: true,
          hasDpp: true,
          hasDppVideo: tIdx % 2 === 0,
          summaryPoints: [
            `Core framework for ${topic} in ${batch.categoryTag}`,
            `Recent UPSC Prelims & Mains question trends`,
            `Annotated handout & DPP practice set`,
          ],
        });
      });
    });
  });

  return generated;
}

export function getTestsForBatch(batch: Batch): PracticeTest[] {
  const seeded = initialStudyData.tests.filter((t) => t.batchId === batch.id);
  if (seeded.length > 0) return seeded;

  const baseQuestions = initialStudyData.tests[0]?.questions ?? [];
  return [
    {
      id: `test-${batch.id}-01`,
      batchId: batch.id,
      title: `${batch.title} — Diagnostic Practice Test 01`,
      subject: batch.subject,
      durationMinutes: 15,
      totalMarks: baseQuestions.length * 2,
      questions: baseQuestions,
    },
  ];
}

export function triggerMockAssetDownload(filename: string, body: string) {
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
