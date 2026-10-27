import { useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import apiClient from '../../api/client';
import FoodCard from '../../components/FoodCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    apiClient.get('/menu').then((r) => setMenu(r.data)).finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingSpinner />;

  const categories = ['All', ...new Set(menu.map((item) => item.category))];
  const filtered = category === 'All' ? menu : menu.filter((item) => item.category === category);

  function handleAdd(item) {
    // TODO: wire up to the cart once CartContext exists
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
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
          {filtered.map((item) => <FoodCard key={item.id} item={item} onAdd={handleAdd} />)}
        </div>
      )}
    </div>
  );
}
