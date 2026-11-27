import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { getWastage, createWastageRecord, deleteWastageRecord } from "../../api/reports";
import { getErrorMessage } from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import FormInput from "../../components/FormInput";
import { getCanadaDateString } from "../../utils/formatters";

const REASONS = ["Unclaimed order", "Over-preparation", "Expired food", "Damaged food", "Other"];
const EMPTY_FORM = { food_name: "", wasted_quantity: "", date: getCanadaDateString(), reason: REASONS[1], notes: "" };

export default function FoodWastagePage() {
  const [records, setRecords] = useState([]);
  const [totalWasted, setTotalWasted] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function load() {
    getWastage().then((data) => {
      setRecords(data.records);
      setTotalWasted(data.total_wasted_quantity);
      setIsLoading(false);
    });
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createWastageRecord({ ...form, wasted_quantity: Number(form.wasted_quantity) });
      setShowForm(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(record) {
    await deleteWastageRecord(record.id);
    load();
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div className="grid grid-cols-2" style={{ marginBottom: 16 }}>
        <div className="card stat-card"><span className="stat-label">Total Wasted Quantity</span><span className="stat-value">{totalWasted}</span></div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "flex-end" }}>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Record Wastage</button>
        </div>
      </div>

      {records.length === 0 ? <EmptyState title="No wastage records yet" /> : (
        <div className="card">
          <table className="table">
            <thead><tr><th>Date</th><th>Food</th><th>Quantity</th><th>Reason</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td><td>{r.food_name}</td><td>{r.wasted_quantity}</td><td>{r.reason}</td><td>{r.notes}</td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => handleDelete(r)}><Trash2 size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Record Food Wastage</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreate}>
              <FormInput label="Food Item" value={form.food_name} onChange={(e) => setForm({ ...form, food_name: e.target.value })} required />
              <FormInput label="Wasted Quantity" type="number" min="0.01" step="0.01" value={form.wasted_quantity} onChange={(e) => setForm({ ...form, wasted_quantity: e.target.value })} required />
              <FormInput label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              <FormInput as="select" label="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}>
                {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </FormInput>
              <FormInput as="textarea" label="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
