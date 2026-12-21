import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Fridge = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', expiry_date: '' });
  const [isCustomInput, setIsCustomInput] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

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

  useEffect(() => {
    if (!token) { setLoading(false); return; }

    axios.get('/api/fridge/', { headers: { Authorization: `Token ${token}` } })
      .then(response => {
        setProducts(response.data);
        localStorage.setItem('fridge_products', JSON.stringify(response.data));
        setError('');
      })
      .catch(err => {
        console.error('Ошибка загрузки холодильника:', err);
        setError('Не удалось загрузить ваш холодильник.');
      })
      .finally(() => setLoading(false));
  }, [token]);

    const handleAddProduct = async (e) => {
    e.preventDefault();
    const name = newProduct.name.trim();
    if (!name) return;

    // быстрая проверка на экране, до запроса к серверу
    const norm = (s) => s.trim().toLowerCase().replace(/ё/g, 'е');
    if (products.some((p) => norm(p.name) === norm(name))) {
      alert(`Продукт «${name}» уже есть в холодильнике.`);
      return;
    }

    const body = { name };
    if (newProduct.expiry_date) body.expiry_date = newProduct.expiry_date;

    try {
      const res = await axios.post('/api/fridge/', body, authConfig());
      setProducts([...products, res.data]);
      setNewProduct({ name: '', expiry_date: '' });
      setIsCustomInput(false);
      setIsAdding(false);
    } catch (err) {
      const data = err.response && err.response.data;
      alert(data && data.name ? data.name[0] : 'Не удалось добавить продукт');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/fridge/${id}/`, { headers: { Authorization: `Token ${token}` } });
      const updatedProducts = products.filter(p => p.id !== id);
      setProducts(updatedProducts);
      localStorage.setItem('fridge_products', JSON.stringify(updatedProducts));
    } catch (err) {
      console.error('Ошибка удаления:', err);
      setError('Не удалось удалить продукт.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] fade-in">
        <div className="spinner"></div>
        <p className="mt-4 text-gray-600">Загрузка холодильника...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="max-w-md mx-auto text-center mt-6 fade-in">
        <div className="glass-card p-10">
          <div className="text-6xl mb-4 animate-pulse">🔒</div>
          <h3 className="text-xl font-semibold mb-2">Доступ ограничен</h3>
          <p className="text-gray-500 mb-6">Чтобы добавлять продукты, нужно авторизоваться.</p>
          <Link to="/profile" className="btn-primary inline-block px-6 py-3 font-semibold no-underline">
            Перейти в профиль
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md md:max-w-4xl mx-auto fade-in">
      {error && <div className="bg-red-100 text-red-800 p-3 rounded-xl mb-4 text-sm">{error}</div>}

      {products.length === 0 ? (
        <div className="glass-card text-center p-10">
          <div className="text-6xl mb-4 animate-pulse">🧊</div>
          <h3 className="text-xl font-semibold mb-2">В холодильнике пусто</h3>
          <p className="text-gray-500 mb-6">Самое время добавить продукты!</p>
          <button className="btn-primary px-6 py-3 font-semibold" onClick={() => setIsAdding(true)}>
            Добавить продукты
          </button>
        </div>
      ) : (
        <div>
          <button className="btn-primary px-6 py-3 mb-4 w-full md:w-auto font-semibold" onClick={() => setIsAdding(true)}>
            + Добавить продукт
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {products.map((product) => (
              <div key={product.id} className="glass-card hover-lift flex justify-between items-center p-4">
                <div>
                  <strong className="text-gray-800">{product.product_name || product.name}</strong>
                  <div className="text-xs text-gray-500 mt-1">
                    Годен до: {product.expiry_date || 'Не указан'}
                  </div>
                </div>
                <button className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
                  onClick={() => handleDelete(product.id)}>
                  Удалить
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isAdding && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="glass-card p-6 w-full max-w-sm">
            <h3 className="text-xl font-bold mb-4">Добавить продукт</h3>
            <form onSubmit={handleAddProduct}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Продукт:</label>
                {!isCustomInput ? (
                  <select className="input" value={newProduct.name}
                    onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} required>
                    <option value="">-- Выберите --</option>
                    {productCatalog.map(item => <option key={item} value={item}>{item}</option>)}
                  </select>
                ) : (
                  <input type="text" placeholder="Введите название" className="input"
                    value={newProduct.name}
                    onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} required />
                )}
                <button type="button" onClick={() => setIsCustomInput(!isCustomInput)}
                  className="mt-2 text-xs text-blue-500 hover:underline">
                  {isCustomInput ? '← Выбрать из справочника' : 'Нет в списке? Ввести вручную'}
                </button>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Срок годности:</label>
                <input type="date" className="input" value={newProduct.expiry_date}
                  onChange={e => setNewProduct({ ...newProduct, expiry_date: e.target.value })} />
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1 py-2 font-semibold">Сохранить</button>
                <button type="button" className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-xl hover:bg-gray-300 font-semibold"
                  onClick={() => setIsAdding(false)}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fridge;