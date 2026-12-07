import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ShoppingList = () => {
  const [recipes, setRecipes] = useState([]); // Список рецептов с сервера
  const [items, setItems] = useState([]); // Список покупок
  const [loading, setLoading] = useState(true);
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [error, setError] = useState('');

  // 1. Получаем рецепты с бэкенда при загрузке
  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const response = await axios.get('/api/recipes/');
        setRecipes(response.data);
        
        // Если рецепты есть, автоматически выбираем первый
        if (response.data.length > 0) {
          generateList(response.data[0].id, response.data);
        }
      } catch (err) {
        console.error("Ошибка загрузки рецептов:", err);
        setError('Не удалось загрузить рецепты. Проверьте соединение с сервером.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, []);

  // 2. Генерация списка покупок
  const generateList = (recipeId, currentRecipes = recipes) => {
    if (!recipeId) {
      setItems([]);
      setSelectedRecipeId(null);
      return;
    }

    const recipe = currentRecipes.find(r => r.id === recipeId);
    if (!recipe) return;

    // Получаем продукты из холодильника (из localStorage)
    const savedFridge = localStorage.getItem('fridge_products');
    const fridgeProducts = savedFridge ? JSON.parse(savedFridge) : [];
    
    // Создаем массив названий продуктов в холодильнике (в нижнем регистре для сравнения)
    const fridgeNames = fridgeProducts.map(p => p.name.toLowerCase());

    // Вычитаем: берем ингредиенты рецепта, оставляем только те, которых нет в холодильнике
    // Предполагается, что у рецепта есть поле ingredients (массив объектов {name, amount, unit})
    const shoppingList = recipe.ingredients
      .filter(ingredient => !fridgeNames.includes(ingredient.name.toLowerCase()))
      .map(ingredient => ({
        ...ingredient,
        id: ingredient.name, // Используем имя как уникальный ID
        checked: false
      }));

    setItems(shoppingList);
    setSelectedRecipeId(recipeId);
  };

  const toggleCheck = (id) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка рецептов...</div>;
  }

  if (error) {
    return <div style={{ padding: '20px', color: 'red' }}>{error}</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2>Список покупок</h2>
          <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>
            Выберите рецепт, и мы исключим то, что уже есть в холодильнике.
          </p>
        </div>
      </div>

      {/* Выбор рецепта (из базы данных) */}
      <div style={styles.formGroup}>
        <label style={{ fontWeight: 'bold', marginBottom: '5px' }}>Выберите рецепт из базы:</label>
        <select 
          style={styles.input}
          value={selectedRecipeId || ''}
          onChange={(e) => generateList(Number(e.target.value))}
        >
          <option value="">-- Не выбрано --</option>
          {recipes.map(recipe => (
            <option key={recipe.id} value={recipe.id}>{recipe.name || recipe.title}</option>
          ))}
        </select>
      </div>

      <div style={{ marginTop: '20px' }}>
        {items.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🛒</div>
            <h3>Список пуст</h3>
            <p>Выберите рецепт или в холодильнике уже есть все продукты.</p>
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
    </div>
  );
};

const styles = {
  container: { padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial, sans-serif', minHeight: '100vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' },
  formGroup: { marginBottom: '15px', display: 'flex', flexDirection: 'column' },
  input: { padding: '10px', marginTop: '5px', border: '1px solid #ccc', borderRadius: '5px', fontSize: '16px' },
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