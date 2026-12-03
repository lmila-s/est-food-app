import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Home() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post('/api/login/', {
        username,
        password
      })
      
      const receivedToken = response.data.token
      if (receivedToken) {
        localStorage.setItem('token', receivedToken)
        setToken(receivedToken)
        // После входа перекидываем на профиль, чтобы человек настроил цели
        navigate('/profile')
      }
    } catch (err) {
      console.error(err)
      setError('Неверный логин или пароль.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken('')
    // Опционально: можно отправить запрос на /api/logout/
  }

  // ЕСЛИ НЕТ ТОКЕНА - ПОКАЗЫВАЕМ ФОРМУ ВХОДА
  if (!token) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-green-700">Вход в Есть!</h1>
        
        {error && (
          <div className="bg-red-100 text-red-800 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Логин</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
              placeholder="Введите логин"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-green-500 focus:border-green-500"
              placeholder="Введите пароль"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 mt-2"
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        
        <p className="text-center text-sm text-gray-500 mt-4">
          Нет аккаунта? (Регистрация появится позже)
        </p>
      </div>
    )
  }

  // ЕСЛИ ТОКЕН ЕСТЬ - ПОКАЗЫВАЕМ МЕНЮ
  return (
    <div className="max-w-md mx-auto p-4 mt-10 text-center">
      <h1 className="text-3xl font-bold text-green-700 mb-2">Добро пожаловать!</h1>
      <p className="text-gray-600 mb-8">Что будем готовить сегодня?</p>
      
      <div className="flex flex-col gap-4">
        <Link to="/fridge" className="bg-white border-2 border-green-500 text-green-700 font-semibold py-4 rounded-lg shadow-sm hover:bg-green-50 transition-colors">
          Мой холодильник
        </Link>
        <Link to="/recipes" className="bg-green-600 text-white font-semibold py-4 rounded-lg shadow-md hover:bg-green-700 transition-colors">
          Подобрать рецепт
        </Link>
        <Link to="/profile" className="bg-white border-2 border-gray-300 text-gray-700 font-semibold py-4 rounded-lg shadow-sm hover:bg-gray-50 transition-colors">
          Мой профиль
        </Link>
      </div>

      <button 
        onClick={handleLogout}
        className="mt-8 text-sm text-red-500 hover:text-red-700 underline"
      >
        Выйти из аккаунта
      </button>
    </div>
  )
}