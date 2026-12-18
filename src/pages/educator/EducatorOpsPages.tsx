import { useState } from 'react';
import { CheckCircle2, Download, Mic, Radio, Video } from 'lucide-react';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { FileUploader } from '../../components/ui/FileUploader';
import { triggerMockAssetDownload } from '../../lib/studyHelpers';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';

export function EducatorLibraryPage() {
  const library = useMarketplaceStore((s) => s.contentLibrary);
  const addLibraryItem = useMarketplaceStore((s) => s.addLibraryItem);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-heading-lg text-[#000000]">Content Library</h1>
        <p className="type-body-md text-[#545d68]">Upload videos, annotated PDFs, and DPP bundles across your batch folders.</p>
      </div>

      <FileUploader
        label="Drag or pick a file to add to GS-II Polity folder"
        onUploaded={(name, size) =>
          addLibraryItem({
            id: `lib-${Date.now()}`,
            title: name,
            folder: 'GS-II Polity',
            kind: name.endsWith('.pdf') ? 'PDF Notes' : 'Video',
            sizeLabel: size,
            status: 'Ready',
            version: 'v1.0',
            uploadedAt: 'Just now',
          })
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {library.map((item) => (
          <div key={item.id} className="rounded-[12px] border border-[#cccccc] p-4 bg-[#ffffff] space-y-2">
            <div className="flex justify-between">
              <span className="px-2 py-0.5 rounded-[4px] bg-[#f0f2f9] type-caption font-bold text-[#001c64]">
                {item.kind}
              </span>
              <span className="type-caption text-[#545d68]">{item.version}</span>
            </div>
            <p className="type-body-strong text-[#000000] truncate">{item.title}</p>
            <p className="type-caption text-[#545d68]">{item.folder} • {item.sizeLabel}</p>
            <span className="inline-flex items-center gap-1 type-caption font-bold text-[#000000]">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {item.status} • {item.uploadedAt}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducatorLivePage() {
  const [liveActive, setLiveActive] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-heading-lg text-[#000000]">Live Class Studio</h1>
          <p className="type-body-md text-[#545d68]">Hardware check, stream control, and recording status.</p>
        </div>
        <button
          type="button"
          onClick={() => setLiveActive((v) => !v)}
          className="button-primary inline-flex items-center gap-2"
        >
          <Radio className="w-4 h-4" aria-hidden="true" />
          <span>{liveActive ? 'End live stream' : 'Go live now'}</span>
        </button>
      </div>

      <div className="rounded-[16px] bg-[#000000] text-[#ffffff] p-8 space-y-6">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
            {liveActive ? 'BROADCASTING • 412 students' : 'STANDBY • Pre-flight check'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMicOn((v) => !v)}
              className="px-3.5 py-2 rounded-full bg-[#ffffff] text-[#000000] type-caption font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mic: {micOn ? 'On' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCamOn((v) => !v)}
              className="px-3.5 py-2 rounded-full bg-[#ffffff] text-[#000000] type-caption font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Camera: {camOn ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>
        <p className="type-heading-md text-[#ffffff] text-center py-10">
          {liveActive ? 'Live class stream active — Recording automatically' : 'Camera & audio ready for Yukti Prarambh Foundation 2027'}
        </p>
      </div>
    </div>
  );
}

export function EducatorTestsPage() {
  const answerSubmissions = useMarketplaceStore((s) => s.answerSubmissions);
  const evaluateAnswerSubmission = useMarketplaceStore((s) => s.evaluateAnswerSubmission);
  const [marksMap, setMarksMap] = useState<Record<string, string>>({});
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-heading-lg text-[#000000]">Tests &amp; Answer Copy Evaluation Queue</h1>
        <p className="type-body-md text-[#545d68]">
          Grade student Mains submissions below—scores update immediately in the Student Answer Writing portal.
        </p>
      </div>

      <div className="space-y-4">
        {answerSubmissions.map((sub) => (
          <div key={sub.id} className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="type-ui-small text-[#001c64]">{sub.paper}</span>
              <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">
                {sub.status} {sub.marks !== undefined ? `(${sub.marks}/10)` : ''}
              </span>
            </div>
            <p className="type-body-strong text-[#000000]">{sub.questionTitle}</p>
            <div className="p-4 rounded-[8px] bg-[#f0f2f9] type-body-md text-[#000000]">
              {sub.answerText}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <input
                type="number"
                min={0}
                max={10}
                step={0.5}
                placeholder="Marks / 10"
                value={marksMap[sub.id] ?? (sub.marks?.toString() || '7.5')}
                onChange={(e) => setMarksMap((p) => ({ ...p, [sub.id]: e.target.value }))}
                className="sm:col-span-3 input-plain px-3 py-2"
              />
              <input
                type="text"
                placeholder="Margin feedback for aspirant..."
                value={commentMap[sub.id] ?? (sub.evaluatorComment || '')}
                onChange={(e) => setCommentMap((p) => ({ ...p, [sub.id]: e.target.value }))}
                className="sm:col-span-6 input-plain px-3 py-2"
              />
              <button
                type="button"
                onClick={() =>
                  evaluateAnswerSubmission(
                    sub.id,
                    Number(marksMap[sub.id] ?? 7.5),
                    commentMap[sub.id] || 'Good structure; add constitutional articles.'
                  )
                }
                className="sm:col-span-3 button-capsule !py-2.5 !px-4"
              >
                Publish evaluation
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducatorDoubtsPage() {
  const doubts = useMarketplaceStore((s) => s.doubts);
  const replyToDoubt = useMarketplaceStore((s) => s.replyToDoubt);
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-heading-lg text-[#000000]">Educator Doubt Inbox</h1>
        <p className="type-body-md text-[#545d68]">
          Replies posted here resolve student doubts live within the 24-hour SLA.
        </p>
      </div>

      <div className="space-y-4">
        {doubts.map((d) => (
          <div key={d.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-3">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="type-caption text-[#545d68]">{d.batchTitle} • {d.subject}</span>
              <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-ui-small text-[#001c64]">
                {d.status} • {d.slaNote}
              </span>
            </div>
            <p className="type-body-strong text-[#000000]">{d.question}</p>

            {d.answer ? (
              <div className="p-3 rounded-[8px] bg-[#f0f2f9] type-ui-md text-[#000000]">
                <strong>Answered:</strong> {d.answer}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={replyDraft[d.id] ?? ''}
                  onChange={(e) => setReplyDraft((p) => ({ ...p, [d.id]: e.target.value }))}
                  placeholder="Write faculty explanation or use canned reply..."
                  className="input-plain flex-1 px-3 py-2"
                />
                <button
                  type="button"
                  onClick={() =>
                    setReplyDraft((p) => ({
                      ...p,
                      [d.id]: 'SDF absorbs overnight excess liquidity at 25 bps below Repo rate.',
                    }))
                  }
                  className="button-outlined !py-2 !px-4 text-[13px]"
                >
                  Canned reply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const text = replyDraft[d.id];
                    if (text?.trim()) replyToDoubt(d.id, text, 'Arjun Deshmukh');
                  }}
                  className="button-primary !py-2 !px-5 text-[14px]"
                >
                  Send reply
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducatorStudentsPage() {
  const students = useMarketplaceStore((s) => s.studentsDirectory);

  const columns: ColumnDef<(typeof students)[number]>[] = [
    { key: 'name', header: 'Student', sortable: true, sortValue: (s) => s.name, render: (s) => <span className="font-bold">{s.name}</span> },
    { key: 'phone', header: 'Mobile', render: (s) => s.phone },
    { key: 'year', header: 'Attempt', render: (s) => `UPSC ${s.attemptYear}` },
    { key: 'score', header: 'Avg Test Score', sortable: true, sortValue: (s) => s.avgScorePercent, render: (s) => `${s.avgScorePercent}%` },
    { key: 'status', header: 'Status', render: (s) => <span className="px-2 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">{s.status}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-heading-lg text-[#000000]">Students CRM</h1>
          <p className="type-body-md text-[#545d68]">Track enrolled learners, test scores, and export CSV.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            triggerMockAssetDownload(
              'educator-students.csv',
              ['Name,Phone,Attempt,AvgScore', ...students.map((s) => `${s.name},${s.phone},${s.attemptYear},${s.avgScorePercent}%`)].join('\n')
            )
          }
          className="button-outlined !py-2 !px-5 inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      <DataTable
        rows={students}
        columns={columns}
        searchPlaceholder="Search student name or mobile..."
        searchFilter={(s, q) => s.name.toLowerCase().includes(q) || s.phone.includes(q)}
      />
    </div>
  );
}
