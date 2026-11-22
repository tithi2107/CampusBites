import { Plus } from "lucide-react";
import { formatCAD } from "../utils/formatters";

export default function FoodCard({ item, onAdd }) {
  const soldOut = !item.is_available || item.available_quantity <= 0;

  return (
    <div className="card food-card">
      <div className="food-image">
        {item.image_url ? <img src={item.image_url} alt={item.name} /> : <span style={{ fontSize: 28 }}>🍽️</span>}
      </div>
      <div className="food-name">{item.name}</div>
      <div className="food-description">{item.description}</div>
      <div className="food-footer">
        <span className="food-price">{formatCAD(item.price)}</span>
        {soldOut ? (
          <span className="sold-out-label">Sold Out</span>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => onAdd(item)}>
            <Plus size={14} /> Add
          </button>
        )}
      </div>
    </div>
  );
}
