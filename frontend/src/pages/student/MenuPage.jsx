import { useEffect, useState } from "react";
import { getMenu } from "../../api/menu";
import { useCart } from "../../context/CartContext";
import FoodCard from "../../components/FoodCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { UtensilsCrossed } from "lucide-react";

export default function MenuPage() {
  const { addItem } = useCart();
  const [menu, setMenu] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    getMenu().then(setMenu).finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingSpinner />;

  const categories = ["All", ...new Set(menu.map((item) => item.category))];
  const filtered = category === "All" ? menu : menu.filter((item) => item.category === category);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`btn btn-sm ${category === cat ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={UtensilsCrossed} title="No items in this category" />
      ) : (
        <div className="grid grid-cols-4">
          {filtered.map((item) => <FoodCard key={item.id} item={item} onAdd={addItem} />)}
        </div>
      )}
    </div>
  );
}
