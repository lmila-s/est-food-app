import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ShoppingList = () => {
  const [items, setItems] = useState([]); // Готовый список с сервера
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Загружаем список покупок с сервера
  useEffect(() => {
    const fetchShoppingList = async () => {
      const token = localStorage.getItem('token');
      try {
        // Используем эндпоинт
        const response = await axios.get('/api/shopping-list/', {
          headers: { Authorization: `Token ${token}` }
        });
        
        setItems(response.data.items.map(item => ({
          ...item,
          checked: false // Добавляем локальное состояние для галочек
        })));
        
      } catch (err) {
        console.error("Ошибка загрузки списка покупок:", err);
        setError('Не удалось загрузить список покупок. Проверьте соединение.');
      } finally {
        setLoading(false);
      }
    };

    fetchShoppingList();
  }, []);

  const toggleCheck = (name) => {
    setItems(items.map(item => 
      item.name === name ? { ...item, checked: !item.checked } : item
    ));
  };

  if (loading) return <div className="p-10 text-center">Загрузка списка покупок...</div>;
  if (error) return <div className="p-10 text-red-500 text-center">{error}</div>;

  return (
    <div className="max-w-md mx-auto p-4 mt-10">
      <h2 className="text-2xl font-bold mb-4">Список покупок</h2>
      <p className="text-sm text-gray-500 mb-6">
        Здесь то, чего не хватает для ваших рецептов (с учетом холодильника).
      </p>

      {items.length === 0 ? (
        <div className="text-center py-10 bg-green-50 rounded-lg border-2 border-dashed border-green-200">
          <div className="text-4xl mb-2">🎉</div>
          <h3 className="text-lg font-semibold text-green-700">Всё есть!</h3>
          <p className="text-gray-500">Вам не нужно ничего покупать.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li 
              key={item.name} 
              className={`flex items-center p-4 rounded-lg border transition-colors ${
                item.checked ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
              }`}
            >
              <label className="flex items-center gap-3 cursor-pointer w-full">
                <input 
                  type="checkbox" 
                  checked={item.checked} 
                  onChange={() => toggleCheck(item.name)}
                  className="w-5 h-5 text-green-600 rounded"
                />
                <div className="flex justify-between items-center w-full">
                  <span className={`font-medium ${
                    item.checked ? 'line-through text-gray-400' : 'text-gray-800'
                  }`}>
                    {item.name}
                  </span>
                  <span className="text-sm text-gray-500">
                    {item.amount} {item.unit}
                  </span>
                </div>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ShoppingList;