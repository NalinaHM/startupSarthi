import { useState } from 'react';
import { CheckCircle2, Download, FileSpreadsheet, UploadCloud, XCircle } from 'lucide-react';
import { api } from '../api/client.js';
import { formatMoney } from '../utils/format.js';

export default function CsvUploadTab({ workspace, onImported, notify }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const currency = workspace?.currency || 'USD';

  async function handleFileSelect(file) {
    if (!file) return;
    setSelectedFile(file);
    setBusy(true);
    try {
      const res = await api.previewCsv(file);
      setPreview(res);
    } catch (err) {
      setPreview(null);
      notify(err.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  async function handleCommit() {
    if (!selectedFile) return;
    setBusy(true);
    try {
      const res = await api.importCsv(selectedFile);
      notify(`Imported ${res.imported_rows} rows from ${res.filename} (${res.skipped_rows} skipped).`, 'ok');
      setSelectedFile(null);
      setPreview(null);
      await onImported();
    } catch (err) {
      notify(err.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">CSV Financial Data Importer</h3>
            <p className="card-sub">
              Required columns: <code>date</code>, <code>type</code> (<code>revenue</code>/<code>expense</code>), <code>category</code>, <code>amount</code> (optional: <code>description</code>, <code>status</code>)
            </p>
          </div>
          <a className="btn" href={api.csvTemplateUrl} download>
            <Download size={15} /> Download CSV Template
          </a>
        </div>

        <label className="dropzone" style={{ display: 'block' }}>
          <input
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />
          <UploadCloud size={34} color="#4f46e5" style={{ marginBottom: 10 }} />
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
            {selectedFile ? selectedFile.name : 'Click to choose a CSV financial file'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            InsightIQ validates every row and previews errors before saving to your ledger.
          </div>
        </label>
      </div>

      {busy && <div className="card">Validating CSV file...</div>}

      {preview && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Validation Preview — {preview.filename}</h3>
              <p className="card-sub">
                {preview.valid_count} valid rows ready to import · {preview.error_count} flagged errors
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn"
                onClick={() => {
                  setPreview(null);
                  setSelectedFile(null);
                }}
              >
                Clear
              </button>
              <button
                className="btn btn-primary"
                disabled={preview.valid_count === 0 || busy}
                onClick={handleCommit}
              >
                <CheckCircle2 size={15} /> Import {preview.valid_count} Valid Rows
              </button>
            </div>
          </div>

          {preview.errors.length > 0 && (
            <div className="alert-item alert-critical" style={{ marginBottom: 16 }}>
              <div className="alert-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <XCircle size={15} /> {preview.errors.length} Row(s) Flagged (will be skipped on import)
              </div>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12.5 }}>
                {preview.errors.slice(0, 8).map((err) => (
                  <li key={err.row}>Row {err.row}: {err.error}</li>
                ))}
              </ul>
            </div>
          )}

          {preview.valid_rows.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>CSV Row</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.valid_rows.slice(0, 15).map((r) => (
                    <tr key={r.row}>
                      <td>#{r.row}</td>
                      <td>{r.tx_date}</td>
                      <td>
                        <span className={`pill ${r.tx_type === 'revenue' ? 'pill-healthy' : 'pill-critical'}`}>
                          {r.tx_type}
                        </span>
                      </td>
                      <td><strong>{r.category}</strong></td>
                      <td>{r.status}</td>
                      <td>{formatMoney(r.amount, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileSpreadsheet size={16} color="#4f46e5" /> Recent CSV Imports
            </h3>
            <p className="card-sub">Audit log of uploaded financial spreadsheets</p>
          </div>
        </div>
        {(workspace?.recent_imports || []).length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13.5, margin: 0 }}>
            No CSV files imported in this workspace yet. Try uploading <code>sample-data/novaflow_saas_sample.csv</code>.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Imported Rows</th>
                  <th>Skipped Rows</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {workspace.recent_imports.map((imp) => (
                  <tr key={imp.id}>
                    <td><strong>{imp.filename}</strong></td>
                    <td>{imp.imported_rows}</td>
                    <td>{imp.skipped_rows}</td>
                    <td>{imp.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
