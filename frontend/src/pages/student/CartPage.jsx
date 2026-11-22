import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { useCart } from "../../context/CartContext";
import EmptyState from "../../components/EmptyState";
import { formatCAD } from "../../utils/formatters";

export default function CartPage() {
  const { items, changeQuantity, removeItem, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description={<Link to="/student/menu">Browse the menu to add items</Link>}
      />
    );
  }

  return (
    <div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Unit Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{formatCAD(item.price)}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => changeQuantity(item.id, -1)}>
                      <Minus size={12} />
                    </button>
                    {item.quantity}
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => changeQuantity(item.id, 1)}
                      disabled={item.quantity >= item.available_quantity}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </td>
                <td>{formatCAD(item.price * item.quantity)}</td>
                <td>
                  <button className="btn btn-secondary btn-sm" onClick={() => removeItem(item.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>Total: {formatCAD(total)}</div>
        <button className="btn btn-primary" onClick={() => navigate("/student/checkout")}>
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
