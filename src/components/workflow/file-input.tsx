import {useRef} from 'react';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Button} from '@/components/ui/button';
import {File, X} from 'lucide-react';

type FileInputProps = {
  id: string;
  label: string;
  onFileChange: (file: File | null) => void;
  file: File | null;
};

export function FileInput({id, label, onFileChange, file}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] || null;
    onFileChange(selectedFile);
  };

  const handleRemoveFile = () => {
    onFileChange(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {file ? (
        <div className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm">
          <div className="flex items-center gap-2 overflow-hidden">
            <File className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <span className="truncate">{file.name}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={handleRemoveFile}
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <Input
          id={id}
          type="file"
          ref={inputRef}
          onChange={handleFileSelect}
          accept=".csv,text/csv"
        />
      )}
    </div>
  );
}
