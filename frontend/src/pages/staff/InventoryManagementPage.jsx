import { useEffect, useState } from "react";
import { Plus, PackagePlus } from "lucide-react";
import { getInventory, createInventoryItem, addStock, updateInventoryItem } from "../../api/inventory";
import { getErrorMessage } from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import FormInput from "../../components/FormInput";

const EMPTY_FORM = { name: "", quantity: "", unit: "kg", minimum_stock_level: "" };

export default function InventoryManagementPage() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [stockTarget, setStockTarget] = useState(null);
  const [stockAmount, setStockAmount] = useState("");

  function load() {
    getInventory().then((data) => {
      setItems(data);
      setIsLoading(false);
    });
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createInventoryItem({
        ...form, quantity: Number(form.quantity), minimum_stock_level: Number(form.minimum_stock_level),
      });
      setShowForm(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleAddStock(e) {
    e.preventDefault();
    await addStock(stockTarget.id, Number(stockAmount));
    setStockTarget(null);
    setStockAmount("");
    load();
  }

  async function toggleAvailability(item) {
    await updateInventoryItem(item.id, { is_available: !item.is_available });
    load();
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Add Item</button>
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Item</th><th>Quantity</th><th>Min Level</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} style={item.is_low_stock ? { background: "var(--color-warning-light)" } : undefined}>
                <td>{item.name}</td>
                <td>{item.quantity} {item.unit} {item.is_low_stock && <span style={{ color: "var(--color-warning)", fontWeight: 700 }}> (Low)</span>}</td>
                <td>{item.minimum_stock_level} {item.unit}</td>
                <td>{item.is_available ? "Available" : "Unavailable"}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setStockTarget(item)}><PackagePlus size={13} /> Add Stock</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => toggleAvailability(item)}>
                    {item.is_available ? "Mark Unavailable" : "Mark Available"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Add Inventory Item</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreate}>
              <FormInput label="Item Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <FormInput label="Initial Quantity" type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
              <FormInput as="select" label="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                {["kg", "litre", "piece"].map((u) => <option key={u} value={u}>{u}</option>)}
              </FormInput>
              <FormInput label="Minimum Stock Level" type="number" min="0" value={form.minimum_stock_level} onChange={(e) => setForm({ ...form, minimum_stock_level: e.target.value })} required />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {stockTarget && (
        <div className="modal-overlay" onClick={() => setStockTarget(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Add Stock: {stockTarget.name}</h3>
            <form onSubmit={handleAddStock}>
              <FormInput label={`Quantity to add (${stockTarget.unit})`} type="number" min="0.01" step="0.01" value={stockAmount} onChange={(e) => setStockAmount(e.target.value)} required />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStockTarget(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
