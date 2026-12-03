import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Recipes() {
  // Теперь тут хранятся реальные продукты
  const [products, setProducts] = useState([]) 
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  // ЗАГРУЗКА ПРОДУКТОВ ИЗ ХОЛОДИЛЬНИКА ПРИ ОТКРЫТИИ СТРАНИЦЫ
  useEffect(() => {
    // Берем токен (если он есть), чтобы сервер понял, чей это холодильник
    const token = localStorage.getItem('token')
    
    if (!token) {
      setError('Вы не авторизованы, поэтому мы не знаем, что у вас в холодильнике.')
      return
    }

    axios.get('/api/fridge/', {
      headers: { Authorization: `Token ${token}` }
    })
      .then(response => {
        // Превращаем полученные данные в формат с галочками
        const fetchedProducts = response.data.map(p => ({
          id: p.id,
          name: p.product_name || p.name, 
          checked: false
        }))
        setProducts(fetchedProducts)
        setError('') // Убираем ошибку, если загрузка прошла успешно
      })
      .catch(err => {
        console.error('Ошибка загрузки холодильника:', err)
        setError('Не удалось загрузить ваш холодильник. Проверьте, работает ли сервер.')
      })
  }, [])

  // Обработчик чекбоксов
  const toggleProduct = (id) => {
    setProducts(products.map(p => 
      p.id === id ? { ...p, checked: !p.checked } : p
    ))
  }

  // Запрос на поиск рецептов
  const handleSearch = async () => {
    setLoading(true)
    setError('')
    setSearched(true)
    const token = localStorage.getItem('token')

    const selectedIds = products.filter(p => p.checked).map(p => p.id)

    try {
      const response = await axios.post('/api/recipes/search/', 
        { product_ids: selectedIds },
        { headers: token ? { Authorization: `Token ${token}` } : {} }
      )
      
      if (response.data && response.data.results) {
        setRecipes(response.data.results)
      } else if (Array.isArray(response.data)) {
        setRecipes(response.data)
      }
    } catch (err) {
      console.error(err)
      setError('Не удалось связаться с сервером. Проверьте подключение к интернету или попробуйте позже.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Подбор рецептов</h1>

      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <h2 className="font-semibold mb-3">Что у вас есть в холодильнике?</h2>
        
        {/* Если продуктов нет (холодильник пуст) */}
        {products.length === 0 && !error && (
          <p className="text-gray-500 mb-4 text-sm">В холодильнике пока пусто. Добавьте продукты на вкладке «Холодильник».</p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          {products.map((product) => (
            <label key={product.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={product.checked}
                onChange={() => toggleProduct(product.id)}
                className="w-5 h-5 text-green-600 rounded"
              />
              <span>{product.name}</span>
            </label>
          ))}
        </div>
        
        <button
          onClick={handleSearch}
          disabled={loading || products.length === 0}
          className="w-full md:w-auto bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Ищем...' : 'Найти рецепты'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {searched && !loading && !error && (
        <>
          {recipes.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-lg shadow-sm">
              <p className="text-gray-500 text-lg mb-2">По вашим продуктам ничего не нашлось.</p>
              <p className="text-sm text-gray-400">Попробуйте выбрать больше продуктов или изменить фильтры.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe) => (
                <div key={recipe.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                  <div className="h-40 bg-green-100 flex items-center justify-center text-green-800">
                    Фото блюда
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="font-bold text-lg mb-2">{recipe.name}</h3>
                    <p className="text-sm text-gray-600 mb-1">
                      Время: {recipe.cooking_time_minutes || recipe.time} мин.
                    </p>
                    {recipe.missing_products_count !== undefined && (
                      <p className={`text-sm mt-auto font-semibold ${recipe.missing_products_count === 0 ? 'text-green-600' : 'text-orange-500'}`}>
                        {recipe.missing_products_count === 0 
                          ? 'Есть все ингредиенты!' 
                          : `Не хватает: ${recipe.missing_products_count} шт.`}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}