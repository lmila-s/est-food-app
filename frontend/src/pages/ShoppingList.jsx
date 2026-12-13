import { useState, useEffect } from 'react'
import axios from 'axios'

export default function ShoppingList() {
  const [recipes, setRecipes] = useState([])
  const [selectedRecipeIds, setSelectedRecipeIds] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')

  // 1. Загружаем все рецепты
  useEffect(() => {
    axios.get('/api/recipes/', { headers: { Authorization: `Token ${token}` } })
      .then(res => setRecipes(res.data))
      .catch(err => console.error(err))
  }, [token])

  // 2. Функция для получения списка покупок
  const fetchShoppingList = async (ids) => {
    if (ids.length === 0) {
      setItems([])
      return
    }

    setLoading(true)
    setError('')

    try {
      const idsString = ids.join(',')
      const response = await axios.get(`/api/shopping-list/?recipe_id=${idsString}`, {
        headers: { Authorization: `Token ${token}` }
      })
      
      if (response.data.items) {
        setItems(response.data.items.map(item => ({ ...item, checked: false })))
      } else {
        setItems([])
      }
    } catch (err) {
      console.error(err)
      setError('Ошибка загрузки списка покупок.')
    } finally {
      setLoading(false)
    }
  }

  // Обработчик выбора рецепта (галочки)
  const toggleRecipe = (id) => {
    let newIds;
    if (selectedRecipeIds.includes(id)) {
      newIds = selectedRecipeIds.filter(rId => rId !== id);
    } else {
      newIds = [...selectedRecipeIds, id];
    }
    setSelectedRecipeIds(newIds);
    fetchShoppingList(newIds);
  }

  const toggleCheck = (name) => {
    setItems(items.map(item => 
      item.name === name ? { ...item, checked: !item.checked } : item
    ))
  }

  return (
    <div className="max-w-md mx-auto p-4 pb-20">
      <h1 className="text-2xl font-bold mb-2">Список покупок</h1>
      <p className="text-sm text-gray-500 mb-6">Выберите рецепты, и мы соберем общий список недостающих продуктов.</p>

      {/* Блок выбора рецептов */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <h2 className="font-semibold mb-3">Выберите рецепты:</h2>
        
        {/* Ограничиваем высоту только для самого списка рецептов, заголовок остается на месте */}
        <div className="max-h-60 overflow-y-auto flex flex-col gap-2 pr-2">
          {recipes.map(r => (
            <label key={r.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedRecipeIds.includes(r.id)}
                onChange={() => toggleRecipe(r.id)}
                className="w-4 h-4 text-green-600 rounded"
              />
              <span className="text-sm">{r.title}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Блок результатов */}
      {loading && <p className="text-center text-gray-500">Считаем список...</p>}
      {error && <p className="text-red-500 text-center">{error}</p>}

      {!loading && !error && selectedRecipeIds.length > 0 && items.length === 0 && (
        <div className="text-center py-10 bg-green-50 rounded-lg border-2 border-dashed border-green-200">
          <div className="text-4xl mb-2">🎉</div>
          <h3 className="text-lg font-semibold text-green-700">Всё есть!</h3>
          <p className="text-gray-500">Для выбранных рецептов ничего покупать не нужно.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {items.map(item => (
            <li key={item.name} className={`flex items-center p-4 rounded-lg border ${item.checked ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
              <label className="flex items-center gap-3 cursor-pointer w-full">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleCheck(item.name)}
                  className="w-5 h-5 text-green-600 rounded"
                />
                <div className="flex justify-between w-full">
                  <span className={item.checked ? 'line-through text-gray-400' : 'text-gray-800 font-medium'}>
                    {item.name}
                  </span>
                  <span className="text-sm text-gray-500">{item.amount} {item.unit}</span>
                </div>
              </label>
            </li>
          ))}
        </ul>
      )}

      {selectedRecipeIds.length === 0 && !loading && (
        <p className="text-center text-gray-500 mt-10">Выберите хотя бы один рецепт выше.</p>
      )}
    </div>
  )
}