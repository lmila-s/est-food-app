import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'

export default function RecipeDetail() {
  const { id } = useParams()
  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const [shoppingList, setShoppingList] = useState([])
  const [isFetchingList, setIsFetchingList] = useState(false)
  const [shoppingError, setShoppingError] = useState('')
  const [allInStock, setAllInStock] = useState(false) // НОВОЕ СОСТОЯНИЕ

  useEffect(() => {
    const token = localStorage.getItem('token')
    axios.get(`/api/recipes/${id}/`, {
      headers: { Authorization: `Token ${token}` }
    })
      .then(response => setRecipe(response.data))
      .catch(err => {
        console.error(err)
        setError('Не удалось загрузить рецепт.')
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleGetShoppingList = async () => {
    setIsFetchingList(true)
    setShoppingError('')
    setAllInStock(false)
    
    const token = localStorage.getItem('token')
    try {
      const response = await axios.get(`/api/shopping-list/?recipe_id=${id}`, {
        headers: { Authorization: `Token ${token}` }
      })
      
      // Проверяем флаг от сервера
      if (response.data.all_in_stock) {
        setAllInStock(true)
        setShoppingList([])
      } else {
        setShoppingList(response.data.items || [])
      }
    } catch (err) {
      console.error('Ошибка списка покупок:', err)
      setShoppingError('Не удалось загрузить список покупок.')
    } finally {
      setIsFetchingList(false)
    }
  }

  if (loading) return <div className="p-10 text-center">Загрузка...</div>
  if (error) return <div className="p-10 text-red-500 text-center">{error}</div>
  if (!recipe) return null

  return (
    <div className="max-w-md mx-auto p-4 pb-20">
      <Link to="/recipes" className="text-green-600 mb-4 inline-block font-medium">← Назад к поиску</Link>
      
      <h1 className="text-2xl font-bold mb-2">{recipe.title}</h1>
      <p className="text-gray-600 mb-4">
        Время: {recipe.cooking_time} мин. | Калории: {recipe.calories ? Math.round(recipe.calories) : '—'} ккал
      </p>

      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <h2 className="font-semibold text-lg mb-3">Ингредиенты</h2>
        <ul className="flex flex-col gap-2">
          {recipe.ingredients && recipe.ingredients.map((ing, idx) => (
            <li key={idx} className="flex justify-between border-b pb-1 text-sm">
              <span>{ing.name}</span>
              <span className="text-gray-500">{ing.amount} {ing.unit}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <h2 className="font-semibold text-lg mb-3">Приготовление</h2>
        <ol className="list-decimal pl-5 flex flex-col gap-2 text-sm text-gray-700">
          {Array.isArray(recipe.steps) 
            ? recipe.steps.map((step, idx) => <li key={idx}>{step}</li>)
            : typeof recipe.steps === 'string' 
              ? recipe.steps.split('\n').filter(Boolean).map((step, idx) => <li key={idx}>{step}</li>)
              : null
          }
        </ol>
      </div>

      <div className="bg-green-50 p-4 rounded-lg shadow-sm border border-green-200">
        <h3 className="font-semibold text-green-800 mb-2">Список покупок</h3>
        
        {shoppingError && (
          <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">{shoppingError}</div>
        )}

        {/* ЕСЛИ ВСЕ ЕСТЬ - ВЫВОДИМ ЗЕЛЕНУЮ ПЛАШКУ */}
        {allInStock ? (
          <div className="text-center py-4">
            <div className="text-4xl mb-2">🎉</div>
            <p className="font-semibold text-green-700">Всё есть дома!</p>
            <p className="text-sm text-gray-500 mt-1 mb-4">Вам не нужно ничего покупать для этого рецепта.</p>
            <button 
              onClick={() => setAllInStock(false)}
              className="text-sm text-green-600 underline hover:text-green-800"
            >
              Скрыть
            </button>
          </div>
        ) : shoppingList.length > 0 ? (
          /* ЕСЛИ ЕСТЬ СПИСОК ЧЕГО НЕ ХВАТАЕТ */
          <div>
            <p className="text-sm text-green-700 mb-3 font-medium">Вам нужно купить:</p>
            <ul className="text-sm flex flex-col gap-2 mb-4">
              {shoppingList.map((item, idx) => (
                <li key={idx} className="flex justify-between bg-white p-3 rounded border border-green-100">
                  <span className="font-medium text-gray-800">{item.name}</span>
                  <span className="font-semibold text-green-700">{item.amount} {item.unit}</span>
                </li>
              ))}
            </ul>
            <button 
              onClick={() => setShoppingList([])}
              className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg text-sm font-semibold"
            >
              Скрыть список
            </button>
          </div>
        ) : (
          /* НАЧАЛЬНОЕ СОСТОЯНИЕ (КНОПКА) */
          <button 
            onClick={handleGetShoppingList}
            disabled={isFetchingList}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {isFetchingList ? 'Проверяем холодильник...' : 'Узнать, что нужно докупить'}
          </button>
        )}
      </div>
    </div>
  )
}