import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { getAllPickupSlots, createPickupSlot, updatePickupSlot, deletePickupSlot } from "../../api/pickupSlots";
import { getErrorMessage } from "../../api/client";
import { getCanadaDateString } from "../../utils/formatters";
import LoadingSpinner from "../../components/LoadingSpinner";
import FormInput from "../../components/FormInput";

const EMPTY_FORM = { date: getCanadaDateString(), start_time: "", end_time: "", max_capacity: "10" };

export default function PickupSlotManagementPage() {
  const [slots, setSlots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [filterDate, setFilterDate] = useState(getCanadaDateString());

  function load() {
    getAllPickupSlots(filterDate).then((data) => {
      setSlots(data);
      setIsLoading(false);
    });
  }

  useEffect(() => { load(); }, [filterDate]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createPickupSlot({ ...form, max_capacity: Number(form.max_capacity), is_active: true });
      setShowForm(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function toggleActive(slot) {
    await updatePickupSlot(slot.id, { is_active: !slot.is_active });
    load();
  }

  async function handleDelete(slot) {
    try {
      await deletePickupSlot(slot.id);
      load();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  async function changeCapacity(slot, delta) {
    try {
      await updatePickupSlot(slot.id, { max_capacity: slot.max_capacity + delta });
      load();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <input className="form-input" type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
        <button className="btn btn-primary" onClick={() => { setForm({ ...EMPTY_FORM, date: filterDate }); setShowForm(true); }}>
          <Plus size={16} /> Add Slot
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Time</th><th>Capacity</th><th>Reserved</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {slots.map((slot) => (
              <tr key={slot.id}>
                <td>{slot.start_time} - {slot.end_time}</td>
                <td style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => changeCapacity(slot, -1)}>-</button>
                  {slot.max_capacity}
                  <button className="btn btn-secondary btn-sm" onClick={() => changeCapacity(slot, 1)}>+</button>
                </td>
                <td>{slot.reserved_count}</td>
                <td>{slot.is_active ? "Active" : "Inactive"}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => toggleActive(slot)}>
                    {slot.is_active ? "Deactivate" : "Activate"}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleDelete(slot)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Add Pickup Slot</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreate}>
              <FormInput label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              <FormInput label="Start Time" type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required />
              <FormInput label="End Time" type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required />
              <FormInput label="Max Capacity" type="number" min="1" value={form.max_capacity} onChange={(e) => setForm({ ...form, max_capacity: e.target.value })} required />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
