import React, { useState, useEffect } from 'react';

const ShoppingList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Тестовый рецепт (Куриный суп с лапшой)
  const mockRecipe = {
    title: "Куриный суп с лапшой",
    ingredients: [
      { name: "Курица", amount: 300, unit: "г" },
      { name: "Лапша", amount: 100, unit: "г" },
      { name: "Лук", amount: 1, unit: "шт" },
      { name: "Морковь", amount: 1, unit: "шт" },
      { name: "Соль", amount: 5, unit: "г" },
      { name: "Вода", amount: 2000, unit: "мл" }
    ]
  };

  const generateList = () => {
    const savedFridge = localStorage.getItem('fridge_products');
    const fridgeProducts = savedFridge ? JSON.parse(savedFridge) : [];
    const fridgeNames = fridgeProducts.map(p => p.name.toLowerCase());

    // Берем ингредиенты рецепта и отсеиваем те, что есть в холодильнике
    const shoppingList = mockRecipe.ingredients
      .filter(ingredient => !fridgeNames.includes(ingredient.name.toLowerCase()))
      .map(ingredient => ({
        ...ingredient,
        id: ingredient.name,
        checked: false
      }));

    setItems(shoppingList);
    setLoading(false);
  };

  useEffect(() => {
    generateList();
  }, []);

  const toggleCheck = (id) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Загрузка списка покупок...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2>Список покупок</h2>
          <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>
            Для рецепта: <strong>{mockRecipe.title}</strong>
          </p>
        </div>
        <button style={styles.refreshBtn} onClick={generateList}>
          Обновить
        </button>
      </div>

      {items.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>🛒</div>
          <h3>Всё есть!</h3>
          <p>В холодильнике достаточно продуктов для этого рецепта.</p>
        </div>
      ) : (
        <ul style={styles.list}>
          {items.map((item) => (
            <li 
              key={item.id} 
              style={{
                ...styles.listItem,
                backgroundColor: item.checked ? '#f0fdf4' : '#ffffff',
                borderColor: item.checked ? '#bbf7d0' : '#e5e7eb'
              }}
            >
              <label style={styles.label}>
                <input 
                  type="checkbox" 
                  checked={item.checked} 
                  onChange={() => toggleCheck(item.id)}
                  style={styles.checkbox}
                />
                <div>
                  <span style={{
                    ...styles.itemName,
                    textDecoration: item.checked ? 'line-through' : 'none',
                    color: item.checked ? '#9ca3af' : '#1f2937'
                  }}>
                    {item.name}
                  </span>
                  <span style={styles.itemQuantity}>{item.amount} {item.unit}</span>
                </div>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const styles = {
  container: { padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial, sans-serif', minHeight: '100vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' },
  refreshBtn: { padding: '8px 12px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' },
  listItem: { display: 'flex', alignItems: 'center', padding: '15px', borderRadius: '8px', border: '1px solid', transition: 'all 0.2s ease', width: '100%', boxSizing: 'border-box' },
  label: { display: 'flex', alignItems: 'center', cursor: 'pointer', width: '100%', gap: '12px' },
  checkbox: { width: '20px', height: '20px', cursor: 'pointer', accentColor: '#4CAF50' },
  itemName: { fontSize: '16px', fontWeight: '500', display: 'block' },
  itemQuantity: { fontSize: '14px', color: '#6b7280', marginLeft: '8px' },
  emptyState: { textAlign: 'center', padding: '40px 20px', border: '2px dashed #ccc', borderRadius: '10px' },
  emptyIcon: { fontSize: '60px', marginBottom: '10px' }
};

export default ShoppingList;