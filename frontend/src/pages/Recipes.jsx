import { useState, useEffect } from 'react'
import axios from 'axios'
import RecipeCard from '../components/RecipeCard'

export default function Recipes() {
  const [products, setProducts] = useState([])
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    const savedFridge = localStorage.getItem('fridge_products');
    if (savedFridge) {
      try {
        const data = JSON.parse(savedFridge);
        const fetchedProducts = data.map(p => ({
          id: p.id, name: p.product_name || p.name, checked: true
        }));
        setProducts(fetchedProducts); setError('');
      } catch (e) {
        console.error('Ошибка чтения продуктов из кэша:', e);
        setError('Не удалось загрузить список продуктов.');
      }
    } else { setError(''); setProducts([]) }
  }, [])

  const toggleProduct = (id) => {
    setProducts(products.map(p => p.id === id ? { ...p, checked: !p.checked } : p))
  }

  const handleSearch = async () => {
    setLoading(true); setError(''); setSearched(true)
    const token = localStorage.getItem('token')
    const selectedIds = products.filter(p => p.checked).map(p => p.id)
    if (selectedIds.length === 0) {
      setError('Выберите хотя бы один продукт для поиска.')
      setLoading(false); return
    }
    try {
      const response = await axios.post('/api/recipes/search/',
        { product_ids: selectedIds },
        { headers: token ? { Authorization: `Token ${token}` } : {} });

      if (response.data && response.data.found === false) setRecipes([])
      else if (response.data && response.data.recipes) setRecipes(response.data.recipes)
      else if (Array.isArray(response.data)) setRecipes(response.data)
    } catch (err) {
      console.error(err)
      setError('Не удалось связаться с сервером. Проверьте подключение или попробуйте позже.')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-4xl mx-auto fade-in">
      <div className="glass-card p-5 mb-6">
        <h2 className="font-semibold mb-3 text-lg">Выберите продукты для рецепта</h2>
        {products.length === 0 && !error && (
          <p className="text-gray-500 mb-4 text-sm">
            В холодильнике пока пусто. Добавьте продукты на вкладке «Холодильник».
          </p>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
          {products.map((product) => (
            <label key={product.id} className="flex items-center gap-2 cursor-pointer bg-white/60 px-3 py-2 rounded-xl border border-transparent hover:border-green-200">
              <input type="checkbox" checked={product.checked}
                onChange={() => toggleProduct(product.id)}
                className="w-5 h-5 text-green-600 rounded" />
              <span className="text-sm">{product.name}</span>
            </label>
          ))}
        </div>
        <button onClick={handleSearch} disabled={loading || products.length === 0}
          className="btn-primary w-full md:w-auto px-8 py-3 font-semibold disabled:opacity-50">
          {loading ? 'Ищем...' : 'Найти рецепты'}
        </button>
      </div>

      {error && <div className="bg-red-100 text-red-800 p-4 rounded-xl mb-6">{error}</div>}

      {searched && !loading && !error && (
        <>
          {recipes.length === 0 ? (
            <div className="glass-card text-center py-10">
              <div className="text-4xl mb-2">🍽️</div>
              <p className="text-gray-500 text-lg mb-2">По вашим продуктам ничего не нашлось.</p>
              <p className="text-sm text-gray-400">Попробуйте выбрать больше продуктов или изменить фильтры.</p>
            </div>
          ) : (
            <div className="recipes-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}