import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Home() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [isRegister, setIsRegister] = useState(false)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [agreeToPd, setAgreeToPd] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const response = await axios.post('/api/login/', { username, password })
      const receivedToken = response.data.token
      if (receivedToken) {
        localStorage.setItem('token', receivedToken)
        setToken(receivedToken); navigate('/profile')
      }
    } catch (err) {
      console.error(err); setError('Неверный логин или пароль.')
    } finally { setLoading(false) }
  }

  const handleRegister = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const response = await axios.post('/api/register/', {
        username, password, email, agree_to_pd: agreeToPd
      })
      const receivedToken = response.data.token
      if (receivedToken) {
        localStorage.setItem('token', receivedToken)
        setToken(receivedToken); navigate('/profile')
      }
    } catch (err) {
      console.error(err)
      if (err.response && err.response.data) {
        const errorMessages = Object.values(err.response.data).flat()
        setError(errorMessages[0] || 'Ошибка регистрации.')
      } else { setError('Не удалось связаться с сервером.') }
    } finally { setLoading(false) }
  }

  const handleLogout = () => { localStorage.removeItem('token'); setToken('') }

  // ===== HERO + О СЕРВИСЕ =====
  const heroSection = (
    <section className="hero">
      <div className="hero-inner">
        <div>
          <h1 className="hero-title">Есть! — умный подбор рецептов</h1>
          <p className="hero-sub">
            Подберём блюдо из продуктов, которые уже есть дома. Учтём аллергии,
            цель по питанию и время готовки — а список покупок соберём автоматически.
          </p>

          <div className="hero-cards">
            <div className="hero-stat">
              <strong>0 лишних покупок</strong>
              <span>список только из недостающего</span>
            </div>
            <div className="hero-stat">
              <strong>5 аллергенов</strong>
              <span>автоматический фильтр</span>
            </div>
            <div className="hero-stat">
              <strong>3 цели</strong>
              <span>похудение · поддержание · набор</span>
            </div>
          </div>

          <div className="hero-actions">
            {token ? (
              <>
                <Link to="/recipes" className="hero-btn">Подобрать рецепт</Link>
                <Link to="/fridge" className="hero-btn-ghost">Мой холодильник</Link>
              </>
            ) : (
              <a href="#login" className="hero-btn">Войти и начать</a>
            )}
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-plate">
            <span className="emoji">🥗</span>
          </div>
          <div className="hero-badge b1">🍳 Готовим из того, что есть</div>
          <div className="hero-badge b2">🛒 Список покупок сам</div>
        </div>
      </div>
    </section>
  )

  // ===== Если не авторизован =====
  if (!token) {
    return (
      <div className="fade-in">
        {heroSection}

        <div id="login" className="glass-card hover-lift max-w-md mx-auto p-7 my-8">
          <div className="text-center text-4xl mb-2">🔑</div>
          <h2 className="text-xl font-extrabold text-center mb-6 text-green-700">
            {isRegister ? 'Регистрация в Есть!' : 'Вход в Есть!'}
          </h2>

          {error && <div className="bg-red-100 text-red-800 p-3 rounded-xl mb-4 text-sm">{error}</div>}

          <form onSubmit={isRegister ? handleRegister : handleLogin} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Логин</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                className="input" placeholder="Введите логин" required />
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="input" placeholder="Введите email" required />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="input" placeholder={isRegister ? 'Минимум 8 символов' : 'Введите пароль'} required />
            </div>

            {isRegister && (
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={agreeToPd} onChange={e => setAgreeToPd(e.target.checked)} required />
                Я согласен на обработку персональных данных
              </label>
            )}

            <button type="submit" disabled={loading}
              className="btn-primary w-full font-semibold py-3 mt-2 disabled:opacity-50">
              {loading ? 'Подождите...' : (isRegister ? 'Зарегистрироваться' : 'Войти')}
            </button>
          </form>

          <div className="text-center mt-4">
            <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-sm text-green-600 hover:text-green-800 underline">
              {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
            </button>
          </div>
        </div>

        <section className="page-container my-10">
          <h2 className="section-title text-center">Зачем нужен «Есть!»</h2>
          <div className="about-grid">
            <div className="about-tile">
              <div className="ico">🧊</div>
              <h3>Учёт продуктов дома</h3>
              <p>Добавляйте продукты и сроки годности — сервис подскажет, что использовать в первую очередь.</p>
            </div>
            <div className="about-tile">
              <div className="ico">🚫</div>
              <h3>Безопасность и аллергии</h3>
              <p>Рецепты с вашими аллергенами автоматически исключаются из подбора.</p>
            </div>
            <div className="about-tile">
              <div className="ico">🛒</div>
              <h3>Список покупок</h3>
              <p>Выбирайте рецепты — список покупок формируется сам, без лишних продуктов.</p>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // ===== Если авторизован =====
  return (
    <div className="fade-in">
      {heroSection}

      <section className="page-container my-8">
        <h2 className="section-title">Быстрые действия</h2>
        <div className="cards-grid grid grid-cols-1 gap-4">
          <Link to="/fridge" className="glass-card hover-lift p-5 flex items-center gap-4 text-green-700 font-semibold no-underline">
            <span className="text-3xl">🧊</span>
            <div>
              <div className="text-base">Мой холодильник</div>
              <div className="text-xs text-gray-500 font-normal">Продукты, которые есть дома</div>
            </div>
          </Link>

          <Link to="/recipes" className="btn-primary p-5 flex items-center gap-4 font-semibold text-left no-underline">
            <span className="text-3xl">🍽️</span>
            <div>
              <div className="text-base">Подобрать рецепт</div>
              <div className="text-xs opacity-80 font-normal">С учётом аллергий и целей</div>
            </div>
          </Link>

          <Link to="/profile" className="glass-card hover-lift p-5 flex items-center gap-4 text-gray-700 font-semibold no-underline">
            <span className="text-3xl">👤</span>
            <div>
              <div className="text-base">Мой профиль</div>
              <div className="text-xs text-gray-500 font-normal">Цель и ограничения</div>
            </div>
          </Link>
        </div>
      </section>

      <section className="page-container my-8">
        <h2 className="section-title">О сервисе «Есть!»</h2>
        <div className="about-grid">
          <div className="about-tile">
            <div className="ico">🧊</div>
            <h3>Учёт продуктов</h3>
            <p>Добавляйте продукты дома, указывайте срок годности — мы подскажем, что использовать в первую очередь.</p>
          </div>
          <div className="about-tile">
            <div className="ico">🚫</div>
            <h3>Безопасность</h3>
            <p>Рецепты с вашими аллергенами автоматически исключаются из подбора.</p>
          </div>
          <div className="about-tile">
            <div className="ico">🛒</div>
            <h3>Список покупок</h3>
            <p>Выбирайте рецепты — список покупок формируется сам, без лишних продуктов.</p>
          </div>
        </div>
      </section>

      <div className="page-container text-center mb-10">
        <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700 underline">
          Выйти из аккаунта
        </button>
      </div>
    </div>
  )
}