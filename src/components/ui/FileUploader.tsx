import { useState } from 'react';
import { CheckCircle2, FileUp } from 'lucide-react';

interface FileUploaderProps {
  label: string;
  accept?: string;
  onUploaded: (fileName: string, sizeLabel: string) => void;
}

export function FileUploader({ label, accept = '*', onUploaded }: FileUploaderProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);

  const handleFile = (file?: File) => {
    if (!file) return;
    setFileName(file.name);
    setProgress(35);
    const sizeMb = Math.max(0.2, file.size / (1024 * 1024)).toFixed(1);
    window.setTimeout(() => setProgress(75), 180);
    window.setTimeout(() => {
      setProgress(100);
      onUploaded(file.name, `${sizeMb} MB`);
    }, 360);
  };

  return (
    <label className="block rounded-[12px] border border-dashed border-[#929496] bg-[#f0f2f9] p-5 text-center cursor-pointer hover:bg-[#ffffff] transition-colors">
      <input
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div className="space-y-2">
        <FileUp className="w-6 h-6 text-[#000000] mx-auto" aria-hidden="true" />
        <p className="type-ui-md font-bold text-[#000000]">{label}</p>
        {fileName ? (
          <div className="space-y-1.5 max-w-xs mx-auto">
            <p className="inline-flex items-center gap-1.5 type-caption text-[#000000] font-bold">
              {progress === 100 && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{fileName}</span>
            </p>
            <div className="h-1.5 w-full bg-[#cccccc] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#000000] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <p className="type-caption text-[#545d68]">
            Click to select a mock PDF, video, or image file
          </p>
        )}
      </div>
    </label>
  );
}
