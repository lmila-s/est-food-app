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

  // Загрузка продуктов с сервера
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    axios.get('/api/fridge/', {
      headers: { Authorization: `Token ${token}` }
    })
      .then(response => {
        setProducts(response.data);
        // Сохраняем в localStorage для экрана "Рецепты"
        localStorage.setItem('fridge_products', JSON.stringify(response.data));
        setError('');
      })
      .catch(err => {
        console.error('Ошибка загрузки холодильника:', err);
        setError('Не удалось загрузить ваш холодильник.');
      })
      .finally(() => setLoading(false));
  }, [token]);

  // Добавление продукта на сервер
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name) return;

    try {
      const response = await axios.post('/api/fridge/', 
        { 
          name: newProduct.name, 
          expiry_date: newProduct.expiry_date || null 
        },
        { headers: { Authorization: `Token ${token}` } }
      );
      
      const updatedProducts = [...products, response.data];
      setProducts(updatedProducts);
      localStorage.setItem('fridge_products', JSON.stringify(updatedProducts));

      setNewProduct({ name: '', expiry_date: '' });
      setIsCustomInput(false);
      setIsAdding(false);
      setError('');
    } catch (err) {
      console.error('Ошибка добавления:', err);
      setError('Не удалось добавить продукт. Возможно, он уже есть.');
    }
  };

  // Удаление продукта с сервера
  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/fridge/${id}/`, {
        headers: { Authorization: `Token ${token}` }
      });
      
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
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="mt-4 text-gray-600">Загрузка холодильника...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="p-5 max-w-md mx-auto text-center mt-10">
        <h2 className="text-2xl font-bold mb-6">Мой холодильник</h2>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-10">
          <div className="text-6xl mb-4">🔒</div>
          <h3 className="text-xl font-semibold mb-2">Доступ ограничен</h3>
          <p className="text-gray-500 mb-6">Чтобы добавлять продукты, нужно авторизоваться.</p>
          <Link to="/profile" className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700">
            Перейти в профиль
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6">Мой холодильник</h2>

      {error && (
        <div className="bg-red-100 text-red-800 p-3 rounded-lg mb-4 text-sm">
          {error}
        </div>
      )}

      {products.length === 0 ? (
        <div className="text-center p-10 border-2 border-dashed border-gray-300 rounded-lg">
          <div className="text-6xl mb-4">🧊</div>
          <h3 className="text-xl font-semibold mb-2">В холодильнике пусто</h3>
          <p className="text-gray-500 mb-6">Самое время добавить продукты!</p>
          <button 
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
            onClick={() => setIsAdding(true)}
          >
            Добавить продукты
          </button>
        </div>
      ) : (
        <div>
          <button 
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 mb-4 w-full font-semibold"
            onClick={() => setIsAdding(true)}
          >
            + Добавить продукт
          </button>
          <ul className="flex flex-col gap-3">
            {products.map((product) => (
              <li key={product.id} className="flex justify-between items-center p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                <div>
                  <strong className="text-gray-800">{product.product_name || product.name}</strong>
                  <div className="text-xs text-gray-500 mt-1">
                    Годен до: {product.expiry_date || 'Не указан'}
                  </div>
                </div>
                <button 
                  className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-sm">
            <h3 className="text-xl font-bold mb-4">Добавить продукт</h3>
            <form onSubmit={handleAddProduct}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Продукт:</label>
                {!isCustomInput ? (
                  <select 
                    className="w-full border border-gray-300 rounded-lg p-2"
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
                    className="w-full border border-gray-300 rounded-lg p-2"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  />
                )}
                <button 
                  type="button" 
                  onClick={() => setIsCustomInput(!isCustomInput)}
                  className="mt-2 text-xs text-blue-500 hover:underline"
                >
                  {isCustomInput ? "← Выбрать из справочника" : "Нет в списке? Ввести вручную"}
                </button>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Срок годности:</label>
                <input 
                  type="date" 
                  className="w-full border border-gray-300 rounded-lg p-2"
                  value={newProduct.expiry_date}
                  onChange={(e) => setNewProduct({...newProduct, expiry_date: e.target.value})}
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-semibold">
                  Сохранить
                </button>
                <button 
                  type="button" 
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 font-semibold" 
                  onClick={() => setIsAdding(false)}
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fridge;