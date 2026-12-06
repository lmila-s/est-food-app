import React, { useState } from 'react';

const ShoppingList = () => {
  // Состояние для списка покупок
  const [items, setItems] = useState([
    { id: 1, name: 'Молоко', quantity: '1 л', checked: false },
    { id: 2, name: 'Хлеб', quantity: '1 шт', checked: true },
    { id: 3, name: 'Яйца', quantity: '10 шт', checked: false },
    { id: 4, name: 'Курица', quantity: '500 г', checked: false },
  ]);

  // Состояния для формы добавления
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', quantity: '' });

  // Переключение чекбокса
  const toggleCheck = (id) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  // Очистка списка
  const clearList = () => {
    setItems([]);
  };

  // Добавление нового продукта (ввод вручную)
  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return; // Проверка, что название не пустое

    const newItemObj = { 
      id: Date.now(), 
      name: newItem.name, 
      quantity: newItem.quantity || '1 шт', // Если кол-во не введено, ставим по умолчанию
      checked: false 
    };
    
    setItems([...items, newItemObj]);
    setNewItem({ name: '', quantity: '' }); // Очищаем форму
    setIsAdding(false); // Закрываем форму
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Список покупок</h2>
        <button style={styles.clearBtn} onClick={clearList}>
          Очистить
        </button>
      </div>

      {/* Если список пуст — показываем заглушку */}
      {items.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>🛒</div>
          <h3>Список пуст</h3>
          <p>Добавьте продукты из рецептов, и они появятся здесь.</p>
          <button style={styles.primaryBtn} onClick={() => setIsAdding(true)}>
            + Добавить продукт
          </button>
        </div>
      ) : (
        /* Если есть продукты — выводим чек-лист */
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
                  <span style={styles.itemQuantity}>{item.quantity}</span>
                </div>
              </label>
            </li>
          ))}
        </ul>
      )}

      {/* Кнопка добавления, если список не пуст */}
      {items.length > 0 && (
        <button style={styles.addBtn} onClick={() => setIsAdding(true)}>
          + Добавить продукт
        </button>
      )}

      {/* Модальное окно для добавления */}
      {isAdding && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>Новый продукт</h3>
            <form onSubmit={handleAddItem}>
              <div style={styles.formGroup}>
                <label>Название продукта:</label>
                <input 
                  type="text" 
                  placeholder="Например: Сахар"
                  style={styles.input}
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  autoFocus // Автоматически ставит курсор в поле
                  required
                />
              </div>
              
              <div style={styles.formGroup}>
                <label>Количество (необязательно):</label>
                <input 
                  type="text" 
                  placeholder="Например: 1 кг"
                  style={styles.input}
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" style={styles.primaryBtn}>Сохранить</button>
                <button type="button" style={styles.cancelBtn} onClick={() => setIsAdding(false)}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ... (Стили остаются такими же, как были)
const styles = {
  container: { padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial, sans-serif', minHeight: '100vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  clearBtn: { padding: '8px 12px', background: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' },
  listItem: { display: 'flex', alignItems: 'center', padding: '15px', borderRadius: '8px', border: '1px solid', transition: 'all 0.2s ease', width: '100%', boxSizing: 'border-box' },
  label: { display: 'flex', alignItems: 'center', cursor: 'pointer', width: '100%', gap: '12px' },
  checkbox: { width: '20px', height: '20px', cursor: 'pointer', accentColor: '#4CAF50' },
  itemName: { fontSize: '16px', fontWeight: '500', display: 'block' },
  itemQuantity: { fontSize: '14px', color: '#6b7280', marginLeft: '8px' },
  emptyState: { textAlign: 'center', padding: '40px 20px', border: '2px dashed #ccc', borderRadius: '10px' },
  emptyIcon: { fontSize: '60px', marginBottom: '10px' },
  primaryBtn: { padding: '10px 15px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px', marginTop: '15px' },
  addBtn: { width: '100%', padding: '12px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px', marginTop: '20px' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  modal: { background: 'white', padding: '20px', borderRadius: '10px', width: '90%', maxWidth: '300px' },
  formGroup: { marginBottom: '15px', display: 'flex', flexDirection: 'column' },
  input: { padding: '8px', marginTop: '5px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' },
  cancelBtn: { padding: '10px 15px', background: '#ccc', color: '#333', border: 'none', borderRadius: '5px', cursor: 'pointer' }
};

export default ShoppingList;