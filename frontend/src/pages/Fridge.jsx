import React, { useState, useEffect } from 'react';

const Fridge = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', expiry_date: '' });
  
  // Возможность ввести свой продукт, если его нет в списке
  const [isCustomInput, setIsCustomInput] = useState(false); 

  // ОГРОМНЫЙ СПРАВОЧНИК ПРОДУКТОВ ИЗ ТВОЕГО ДОКУМЕНТА
  const productCatalog = [
    // Овощи и зелень
    "Картофель", "Морковь", "Лук", "Чеснок", "Помидор", "Огурец", 
    "Перец болгарский", "Капуста", "Кабачок", "Свекла", "Салат листовой",
    // Фрукты и ягоды
    "Яблоко", "Банан", "Лимон", "Апельсин",
    // Мясо и птица
    "Курица", "Куриная грудка", "Индейка", "Говядина", "Фарш",
    // Рыба и морепродукты
    "Рыба", "Лосось", "Креветки",
    // Молочные продукты и яйца
    "Молоко", "Сыр", "Творог", "Сметана", "Масло сливочное", "Яйца",
    // Крупы, макароны и мука
    "Рис", "Гречка", "Овсянка", "Макароны", "Лапша", "Мука",
    // Масла, соусы и специи
    "Масло растительное", "Соль", "Сахар", "Перец черный", "Вода", "Мед", "Соевый соус",
    // Бобовые
    "Фасоль", "Горошек зеленый",
    // Прочее
    "Орехи", "Изюм", "Хлеб", "Сыр плавленый", "Бульон", "Зелень"
  ];

  // 1. Имитация загрузки данных
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setProducts([]); // Пустой холодильник при старте
    }, 1000); 
    return () => clearTimeout(timer);
  }, []);

  // 2. Добавление продукта
  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name) return;

    setProducts([...products, { ...newProduct, id: Date.now() }]);
    setNewProduct({ name: '', expiry_date: '' });
    setIsCustomInput(false); // Сбрасываем режим ввода
    setIsAdding(false);
  };

  // 3. Удаление продукта
  const handleDelete = (id) => {
    setProducts(products.filter(p => p.id !== id));
  };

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

      {/* Форма добавления */}
      {isAdding && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>Добавить продукт</h3>
            <form onSubmit={handleAddProduct}>
              
              <div style={styles.formGroup}>
                <label>Продукт:</label>
                {!isCustomInput ? (
                  // Большой выпадающий список
                  <select 
                    style={styles.input}
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  >
                    <option value="">-- Выберите из списка --</option>
                    {productCatalog.map(item => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                ) : (
                  // Поле для ручного ввода
                  <input 
                    type="text" 
                    placeholder="Введите название"
                    style={styles.input}
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  />
                )}
                
                {/* Кнопка переключения режима */}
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

// Стили остаются прежними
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