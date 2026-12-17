import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

export default function ShoppingList() {
  const [recipes, setRecipes] = useState([])
  const [recipesLoading, setRecipesLoading] = useState(true)
  const [recipesError, setRecipesError] = useState('')

  const [selectedRecipeIds, setSelectedRecipeIds] = useState([])
  const [items, setItems] = useState([])
  const [allInStock, setAllInStock] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')

  // 1. Загружаем рецепты
  useEffect(() => {
    if (!token) {
      setRecipesLoading(false)
      return
    }

    setRecipesLoading(true)
    setRecipesError('')

    axios
      .get('/api/recipes/', {
        headers: { Authorization: `Token ${token}` },
      })
      .then((res) => {
        // Поддержка обычного массива и DRF-пагинации { results: [...] }
        const data = res.data?.results || res.data?.recipes || res.data
        setRecipes(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        console.error('Ошибка загрузки рецептов:', err)
        if (err.response?.status === 401) {
          setRecipesError('Требуется авторизация. Войдите в профиль.')
        } else {
          setRecipesError('Не удалось загрузить список рецептов. Проверьте, что бэкенд запущен.')
        }
      })
      .finally(() => setRecipesLoading(false))
  }, [token])

  // 2. Получаем список покупок по выбранным рецептам
  const fetchShoppingList = async (ids) => {
    if (ids.length === 0) {
      setItems([])
      setAllInStock(false)
      setError('')
      return
    }

    setLoading(true)
    setError('')
    setAllInStock(false)

    try {
      const idsString = ids.join(',')
      const response = await axios.get(`/api/shopping-list/?recipe_id=${idsString}`, {
        headers: { Authorization: `Token ${token}` },
      })

      if (response.data?.all_in_stock) {
        setAllInStock(true)
        setItems([])
      } else {
        const list = response.data?.items || response.data?.results || []
        setItems(
          Array.isArray(list)
            ? list.map((item) => ({ ...item, checked: false }))
            : []
        )
      }
    } catch (err) {
      console.error('Ошибка загрузки списка покупок:', err)
      if (err.response?.status === 401) {
        setError('Нужна авторизация. Войдите в аккаунт.')
      } else {
        setError('Ошибка загрузки списка покупок.')
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleRecipe = (id) => {
    let newIds
    if (selectedRecipeIds.includes(id)) {
      newIds = selectedRecipeIds.filter((rId) => rId !== id)
    } else {
      newIds = [...selectedRecipeIds, id]
    }
    setSelectedRecipeIds(newIds)
    fetchShoppingList(newIds)
  }

  const toggleCheck = (name) => {
    setItems(
      items.map((item) =>
        item.name === name ? { ...item, checked: !item.checked } : item
      )
    )
  }

  // Если нет токена — просим войти
  if (!token) {
    return (
      <div className="max-w-md mx-auto text-center fade-in">
        <div className="glass-card p-10">
          <div className="text-6xl mb-4 animate-pulse">🔒</div>
          <h3 className="text-xl font-semibold mb-2">Доступ ограничен</h3>
          <p className="text-gray-500 mb-6">
            Чтобы формировать список покупок, нужно авторизоваться.
          </p>
          <Link
            to="/profile"
            className="btn-primary inline-block px-6 py-3 font-semibold no-underline"
          >
            Перейти в профиль
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md md:max-w-4xl mx-auto fade-in">
      <p className="text-sm text-gray-500 mb-6">
        Выберите рецепты, и мы соберем общий список недостающих продуктов.
      </p>

      {/* Блок выбора рецептов */}
      <div className="glass-card p-5 mb-6">
        <h2 className="font-semibold mb-3">Выберите рецепты:</h2>

        {recipesLoading && (
          <div className="flex items-center gap-3 text-gray-500 text-sm">
            <div className="spinner" style={{ width: 20, height: 20, borderWidth: 3 }} />
            <span>Загрузка рецептов...</span>
          </div>
        )}

        {!recipesLoading && recipesError && (
          <div className="bg-red-100 text-red-800 p-3 rounded-xl text-sm mb-3">
            {recipesError}
          </div>
        )}

        {!recipesLoading && !recipesError && recipes.length === 0 && (
          <p className="text-sm text-gray-500">
            В базе пока нет рецептов. Добавьте их через админку или загрузите фикстуры.
          </p>
        )}

        {!recipesLoading && !recipesError && recipes.length > 0 && (
          <div className="max-h-64 overflow-y-auto flex flex-col gap-2 pr-2">
            {recipes.map((r) => (
              <label
                key={r.id}
                className={`flex items-center gap-3 cursor-pointer px-3 py-2 rounded-xl border transition-all ${
                  selectedRecipeIds.includes(r.id)
                    ? 'border-green-400 bg-green-50'
                    : 'border-transparent bg-white/60 hover:border-green-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedRecipeIds.includes(r.id)}
                  onChange={() => toggleRecipe(r.id)}
                  className="w-4 h-4 text-green-600 rounded"
                />
                <span className="text-sm font-medium text-gray-800">
                  {r.title || r.name}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Состояния загрузки / ошибок */}
      {loading && (
        <div className="flex items-center justify-center gap-3 text-gray-500 py-6">
          <div className="spinner" />
          <span>Считаем список...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Если всё есть */}
      {!loading && !error && selectedRecipeIds.length > 0 && allInStock && (
        <div className="glass-card text-center py-10 border-2 border-dashed border-green-200">
          <div className="text-4xl mb-2 animate-bounce">🎉</div>
          <h3 className="text-lg font-semibold text-green-700">Всё есть!</h3>
          <p className="text-gray-500">
            Для выбранных рецептов ничего покупать не нужно.
          </p>
        </div>
      )}

      {/* Если список сформирован и не пустой */}
      {!loading && !error && items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item) => (
            <div
              key={item.name}
              className={`glass-card hover-lift flex items-center p-4 ${
                item.checked ? 'bg-green-50 border-green-200' : ''
              }`}
            >
              <label className="flex items-center gap-3 cursor-pointer w-full">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleCheck(item.name)}
                  className="w-5 h-5 text-green-600 rounded"
                />
                <div className="flex justify-between w-full">
                  <span
                    className={
                      item.checked
                        ? 'line-through text-gray-400'
                        : 'text-gray-800 font-medium'
                    }
                  >
                    {item.name}
                  </span>
                  <span className="text-sm text-gray-500">
                    {item.amount} {item.unit}
                  </span>
                </div>
              </label>
            </div>
          ))}
        </div>
      )}

      {/* Если ещё ничего не выбрано */}
      {selectedRecipeIds.length === 0 && !loading && !recipesLoading && recipes.length > 0 && (
        <p className="text-center text-gray-500 mt-10">
          Выберите хотя бы один рецепт выше.
        </p>
      )}
    </div>
  )
}