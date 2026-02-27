import { useState } from 'react';
import './Data.css';

export type DataType =
  | 'claims'
  | 'enrollment'
  | 'benefit-plans'
  | 'provider-network'
  | 'fee-schedules';

const DATA_TYPES: { value: DataType; label: string }[] = [
  { value: 'claims', label: 'Claims Data' },
  { value: 'enrollment', label: 'Enrollment Data' },
  { value: 'benefit-plans', label: 'Benefit Plans' },
  { value: 'provider-network', label: 'Provider Network' },
  { value: 'fee-schedules', label: 'Fee Schedules' },
];

export function DataUpload() {
  const [dataType, setDataType] = useState<DataType>('claims');
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  return (
    <div className="data-page">
      <section className="data-section" aria-labelledby="upload-heading">
        <h2 id="upload-heading" className="data-section__title">
          Upload New Data
        </h2>

        <div className="data-form-group">
          <span className="data-form-group__label">Select Data Type:</span>
          <div className="data-form-group__radios" role="radiogroup" aria-label="Data type">
            {DATA_TYPES.map((opt) => (
              <label key={opt.value} className="data-radio">
                <input
                  type="radio"
                  name="dataType"
                  value={opt.value}
                  checked={dataType === opt.value}
                  onChange={() => setDataType(opt.value)}
                  className="data-radio__input"
                />
                <span className="data-radio__label">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="data-form-group">
          <span className="data-form-group__label">Upload File:</span>
          <div
            className={`data-dropzone ${dragOver ? 'data-dropzone--active' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <p className="data-dropzone__text">Drag and drop file here</p>
            <p className="data-dropzone__or">or</p>
            <label className="data-dropzone__button">
              <span>Choose File to Upload</span>
              <input
                type="file"
                className="data-dropzone__input"
                accept=".csv,.xlsx,.xls,application/vnd.ms-excel"
                onChange={handleFileChange}
                aria-label="Choose file"
              />
            </label>
            <p className="data-dropzone__hint">
              Supported formats: CSV, Excel (.xlsx), EDI 837/835/834
            </p>
            <p className="data-dropzone__hint">Max file size: 500MB</p>
            {file && (
              <p className="data-dropzone__file" aria-live="polite">
                Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>
        </div>

        <div className="data-form-actions">
          <a href="/data" className="data-btn data-btn--secondary">
            Cancel
          </a>
          <button type="button" className="data-btn data-btn--primary" disabled={!file}>
            Upload & Validate
          </button>
        </div>
      </section>
    </div>
  );
}
