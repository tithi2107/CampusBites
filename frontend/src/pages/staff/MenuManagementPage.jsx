import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { getMenu, createMenuItem, updateMenuItem, deleteMenuItem } from "../../api/menu";
import { getErrorMessage } from "../../api/client";
import { getCanadaDateString } from "../../utils/formatters";
import LoadingSpinner from "../../components/LoadingSpinner";
import FormInput from "../../components/FormInput";
import ConfirmDialog from "../../components/ConfirmDialog";

const EMPTY_FORM = {
  name: "", description: "", price: "", category: "Snacks", available_quantity: "",
  is_available: true, available_date: getCanadaDateString(), image_url: "",
};

export default function MenuManagementPage() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  function load() {
    getMenu(getCanadaDateString()).then((data) => {
      setItems(data);
      setIsLoading(false);
    });
  }

  useEffect(() => { load(); }, []);

  function openCreateForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
    setError("");
  }

  function openEditForm(item) {
    setForm({ ...item, price: String(item.price), available_quantity: String(item.available_quantity) });
    setEditingId(item.id);
    setShowForm(true);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = { ...form, price: Number(form.price), available_quantity: Number(form.available_quantity) };
    try {
      if (editingId) {
        await updateMenuItem(editingId, payload);
      } else {
        await createMenuItem(payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete() {
    await deleteMenuItem(deleteTarget.id);
    setDeleteTarget(null);
    load();
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={openCreateForm}><Plus size={16} /> Add Item</button>
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Available Qty</th><th>Status</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>${item.price}</td>
                <td>{item.available_quantity}</td>
                <td>{item.is_available ? "Available" : "Unavailable"}</td>
                <td>{item.available_date}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEditForm(item)}><Pencil size={13} /></button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setDeleteTarget(item)}><Trash2 size={13} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>{editingId ? "Edit Menu Item" : "Add Menu Item"}</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <FormInput label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <FormInput as="textarea" label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
              <FormInput label="Price ($)" type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              <FormInput as="select" label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {["Snacks", "Meals", "Drinks", "Breakfast"].map((c) => <option key={c} value={c}>{c}</option>)}
              </FormInput>
              <FormInput label="Available Quantity" type="number" min="0" value={form.available_quantity} onChange={(e) => setForm({ ...form, available_quantity: e.target.value })} required />
              <FormInput label="Available Date" type="date" value={form.available_date} onChange={(e) => setForm({ ...form, available_date: e.target.value })} required />
              <FormInput label="Image URL (optional)" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              <div className="form-group">
                <label>
                  <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> Available for ordering
                </label>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete menu item?"
          message={`This will permanently remove "${deleteTarget.name}" from the menu.`}
          confirmLabel="Delete"
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
