import { useState } from 'react';
import { FileText, Trash2, CheckSquare, Square, Sparkles, Plus } from 'lucide-react';

export default function TravelDocsChecklist({
  trip,
  onAddDoc,
  onDeleteDoc,
  onGeneratePacking,
  onTogglePacking,
}) {
  const [docForm, setDocForm] = useState({
    title: '',
    docType: 'Flight',
    referenceNumber: '',
    notes: '',
  });

  const handleDocSubmit = (e) => {
    e.preventDefault();
    if (!docForm.title.trim()) return;
    onAddDoc(docForm);
    setDocForm({ title: '', docType: 'Flight', referenceNumber: '', notes: '' });
  };

  return (
    <div className="vault-grid">
      {/* Travel Documents Vault */}
      <div className="panel">
        <div className="panel-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}>
            <FileText size={18} color="#14b8a6" /> Travel Documents Vault
          </h3>
        </div>

        <form onSubmit={handleDocSubmit} style={{ marginBottom: '18px' }}>
          <div className="form-grid" style={{ marginTop: 0 }}>
            <input
              required
              className="form-control"
              placeholder="Document Title (e.g., Flight Ticket)"
              value={docForm.title}
              onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
            />
            <select
              className="form-control"
              value={docForm.docType}
              onChange={(e) => setDocForm({ ...docForm, docType: e.target.value })}
            >
              <option>Flight</option>
              <option>Hotel</option>
              <option>ID/Passport</option>
              <option>Insurance</option>
              <option>Ticket</option>
              <option>Other</option>
            </select>
            <input
              className="form-control"
              placeholder="Ref / PNR Number"
              value={docForm.referenceNumber}
              onChange={(e) => setDocForm({ ...docForm, referenceNumber: e.target.value })}
            />
            <input
              className="form-control"
              placeholder="Notes (Terminal, Check-in)"
              value={docForm.notes}
              onChange={(e) => setDocForm({ ...docForm, notes: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
            <Plus size={15} /> Store Document
          </button>
        </form>

        {(trip.travelDocs || []).length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>No travel documents saved yet.</p>
        ) : (
          trip.travelDocs.map((doc) => (
            <div key={doc._id} className="doc-item">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong>{doc.title}</strong>
                  <span className="badge badge-info">{doc.docType}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '3px' }}>
                  {doc.referenceNumber && `Ref: ${doc.referenceNumber} • `}{doc.notes}
                </div>
              </div>
              <button className="btn btn-danger" onClick={() => onDeleteDoc(doc._id)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Smart Packing Checklist */}
      <div className="panel">
        <div className="panel-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}>
            <CheckSquare size={18} color="#818cf8" /> Smart Packing Checklist
          </h3>
          <button className="btn btn-primary" onClick={onGeneratePacking}>
            <Sparkles size={15} /> Auto-Generate
          </button>
        </div>

        {(trip.packingList || []).length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
            Click <strong>Auto-Generate</strong> to build a smart packing list based on your itinerary!
          </p>
        ) : (
          trip.packingList.map((p) => (
            <div
              key={p._id}
              className="pack-item"
              style={{ cursor: 'pointer', opacity: p.packed ? 0.6 : 1 }}
              onClick={() => onTogglePacking(p._id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {p.packed ? <CheckSquare size={18} color="#10b981" /> : <Square size={18} color="#94a3b8" />}
                <span style={{ textDecoration: p.packed ? 'line-through' : 'none' }}>{p.item}</span>
              </div>
              <span className={`badge ${p.packed ? 'badge-success' : 'badge-warning'}`}>
                {p.packed ? 'Packed' : 'Pending'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}