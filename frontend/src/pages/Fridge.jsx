import React, { useState, useEffect } from 'react';

const Fridge = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', expiry_date: '' });

  const productCatalog = ["Курица", "Рис", "Молоко", "Яйца", "Соль", "Перец"];

  // 1. Загрузка данных с API (GET)
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/products/');
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        console.error("Ошибка сервера:", response.status);
        setProducts([]);
      }
    } catch (error) {
      console.error("Ошибка сети:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // 2. Добавление продукта (POST)
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name) return;

    try {
      const response = await fetch('http://127.0.0.1:8000/api/products/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
      
      if (response.ok) {
        const savedProduct = await response.json();
        setProducts([...products, savedProduct]);
      } else {
        // Если сервер вернул ошибку (например, 401 Unauthorized), 
        // всё равно добавляем локально, чтобы форма работала для демо
        alert("Сервер отклонил запрос (возможно, нет авторизации). Добавлено локально.");
        setProducts([...products, { ...newProduct, id: Date.now() }]);
      }
    } catch (error) {
      console.error("Ошибка сети при добавлении:", error);
      setProducts([...products, { ...newProduct, id: Date.now() }]);
    }

    setNewProduct({ name: '', expiry_date: '' });
    setIsAdding(false);
  };

  // 3. Удаление продукта (DELETE)
  const handleDelete = async (id) => {
    try {
      await fetch(`http://127.0.0.1:8000/api/products/${id}/`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error("Ошибка сети при удалении:", error);
    }
    // Обновляем список на экране в любом случае
    setProducts(products.filter(p => p.id !== id));
  };

  // --- Отрисовка экрана (осталась без изменений) ---

  if (loading) {
    return (
      <div style={styles.center}>
        <div className="spinner" style={styles.spinner}></div>
        <p>Загрузка холодильника...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h2>Мой холодильник</h2>

      {products.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <img 
              src="https://cdn-icons-png.flaticon.com/512/2972/2972463.png" 
              alt="Пустой холодильник" 
              style={{ width: '120px' }} 
            />
          </div>
          <h3>В холодильнике пусто</h3>
          <p>Самое время добавить продукты!</p>
          <button style={styles.primaryBtn} onClick={() => setIsAdding(true)}>
            Добавить продукты
          </button>
        </div>
      ) : (
        <div>
          <button style={styles.primaryBtn} onClick={() => setIsAdding(true)}>
            + Добавить продукт
          </button>
          <ul style={styles.list}>
            {products.map((product) => (
              <li key={product.id} style={styles.listItem}>
                <div>
                  <strong>{product.name}</strong>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    Годен до: {product.expiry_date || 'Не указан'}
                  </div>
                </div>
                <button 
                  style={styles.deleteBtn} 
                  onClick={() => handleDelete(product.id)}
                >
                  Удалить
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isAdding && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>Добавить продукт</h3>
            <form onSubmit={handleAddProduct}>
              <div style={styles.formGroup}>
                <label>Продукт из справочника:</label>
                <select 
                  style={styles.input}
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  required
                >
                  <option value="">-- Выберите --</option>
                  {productCatalog.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
              
              <div style={styles.formGroup}>
                <label>Срок годности:</label>
                <input 
                  type="date" 
                  style={styles.input}
                  value={newProduct.expiry_date}
                  onChange={(e) => setNewProduct({...newProduct, expiry_date: e.target.value})}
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

const styles = {
  container: { padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '50px' },
  spinner: { border: '4px solid #f3f3f3', borderTop: '4px solid #3498db', borderRadius: '50%', width: '30px', height: '30px', animation: 'spin 1s linear infinite' },
  emptyState: { textAlign: 'center', padding: '40px 20px', border: '2px dashed #ccc', borderRadius: '10px' },
  primaryBtn: { padding: '10px 15px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px' },
  cancelBtn: { padding: '10px 15px', background: '#ccc', color: '#333', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  list: { listStyle: 'none', padding: 0, marginTop: '20px' },
  listItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#f9f9f9', marginBottom: '10px', borderRadius: '8px', border: '1px solid #eee' },
  deleteBtn: { padding: '5px 10px', background: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  modal: { background: 'white', padding: '20px', borderRadius: '10px', width: '300px' },
  formGroup: { marginBottom: '15px', display: 'flex', flexDirection: 'column' },
  input: { padding: '8px', marginTop: '5px', border: '1px solid #ccc', borderRadius: '4px' }
};

const styleTag = document.createElement("style");
styleTag.innerHTML = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
document.head.appendChild(styleTag);

export default Fridge;