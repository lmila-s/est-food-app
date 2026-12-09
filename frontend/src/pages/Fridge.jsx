import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Для ссылки на профиль

const Fridge = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', expiry_date: '' });
  const [isCustomInput, setIsCustomInput] = useState(false);
  
  // Проверяем, есть ли токен (залогинен ли пользователь)
  const token = localStorage.getItem('token');

  // Справочник продуктов
  const productCatalog = [
    "Картофель", "Морковь", "Лук", "Чеснок", "Помидор", "Огурец", 
    "Перец болгарский", "Капуста", "Кабачок", "Свекла", "Салат листовой",
    "Яблоко", "Банан", "Лимон", "Апельсин",
    "Курица", "Куриная грудка", "Индейка", "Говядина", "Фарш",
    "Рыба", "Лосось", "Креветки",
    "Молоко", "Сыр", "Творог", "Сметана", "Масло сливочное", "Яйца",
    "Рис", "Гречка", "Овсянка", "Макароны", "Лапша", "Мука",
    "Масло растительное", "Соль", "Сахар", "Перец черный", "Вода", "Мед", "Соевый соус",
    "Фасоль", "Горошек зеленый",
    "Орехи", "Изюм", "Хлеб", "Сыр плавленый", "Бульон", "Зелень"
  ];

  // Загрузка из памяти (только если есть токен)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (token) {
        const saved = localStorage.getItem('fridge_products');
        setProducts(saved ? JSON.parse(saved) : []);
      }
      setLoading(false);
    }, 500); 
    return () => clearTimeout(timer);
  }, [token]);

  // Добавление продукта
  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name) return;

    const updatedProducts = [...products, { ...newProduct, id: Date.now() }];
    setProducts(updatedProducts);
    localStorage.setItem('fridge_products', JSON.stringify(updatedProducts));

    setNewProduct({ name: '', expiry_date: '' });
    setIsCustomInput(false);
    setIsAdding(false);
  };

  // Удаление продукта
  const handleDelete = (id) => {
    const updatedProducts = products.filter(p => p.id !== id);
    setProducts(updatedProducts);
    localStorage.setItem('fridge_products', JSON.stringify(updatedProducts));
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <div className="spinner" style={styles.spinner}></div>
        <p>Загрузка холодильника...</p>
      </div>
    );
  }

  // --- ПРОВЕРКА АВТОРИЗАЦИИ ---
  // Если токена нет, показываем заглушку
  if (!token) {
    return (
      <div style={styles.container}>
        <h2>Мой холодильник</h2>
        <div style={styles.emptyState}>
          <div style={{ fontSize: '60px', marginBottom: '15px' }}>🔒</div>
          <h3>Доступ ограничен</h3>
          <p>Чтобы добавлять продукты в холодильник, вам нужно авторизоваться.</p>
          <Link to="/profile" style={{ textDecoration: 'none' }}>
            <button style={styles.primaryBtn}>
              Перейти в профиль
            </button>
          </Link>
        </div>
      </div>
    );
  }

  // Если токен есть — показываем обычный холодильник
  return (
    <div style={styles.container}>
      <h2>Мой холодильник</h2>

      {products.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <img src="https://cdn-icons-png.flaticon.com/512/2972/2972463.png" alt="Пустой холодильник" style={{ width: '120px' }} />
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
                <button style={styles.deleteBtn} onClick={() => handleDelete(product.id)}>
                  Удалить
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Модальное окно добавления */}
      {isAdding && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>Добавить продукт</h3>
            <form onSubmit={handleAddProduct}>
              <div style={styles.formGroup}>
                <label>Продукт:</label>
                {!isCustomInput ? (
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
                ) : (
                  <input 
                    type="text" 
                    placeholder="Введите название"
                    style={styles.input}
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  />
                )}
                <button 
                  type="button" 
                  onClick={() => setIsCustomInput(!isCustomInput)}
                  style={{ marginTop: '5px', background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', textAlign: 'left', padding: 0, fontSize: '12px' }}
                >
                  {isCustomInput ? "← Выбрать из справочника" : "Нет в списке? Ввести вручную"}
                </button>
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
  primaryBtn: { padding: '10px 15px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px', display: 'inline-block' },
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