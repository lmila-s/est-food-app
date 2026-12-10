import { useState, useEffect } from 'react'
import axios from 'axios'

const GOALS = [
  { value: 'LOSS', label: 'Похудение' },
  { value: 'MAINTAIN', label: 'Поддержание' },
  { value: 'GAIN', label: 'Набор массы' },
]

const ALLERGIES = [
  { value: 'nuts', label: 'Орехи' },
  { value: 'milk', label: 'Молоко' },
  { value: 'gluten', label: 'Глютен' },
  { value: 'seafood', label: 'Морепродукты' },
  { value: 'eggs', label: 'Яйца' },
]

export default function Profile() {
  const [goal, setGoal] = useState('MAINTAIN')
  const [allergies, setAllergies] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [token, setToken] = useState(localStorage.getItem('token') || '')

  // Функция входа/регистрации
  const login = async () => {
    try {
      // 1. Пытаемся войти
      const response = await axios.post('/api/login/', {
        username: 'gleb',
        password: 'test12345' // Сменили пароль на более надежный
      })
      const receivedToken = response.data.token
      if (receivedToken) {
        localStorage.setItem('token', receivedToken)
        setToken(receivedToken)
        return receivedToken
      }
    } catch (error) {
      console.log('Вход не удался, пробуем регистрацию...')
      // 2. Если войти не удалось, пробуем зарегистрироваться
      try {
        const regResponse = await axios.post('/api/register/', {
          username: 'gleb',
          password: 'test12345',
          agree_to_pd: true,
          goal: 'MAINTAIN',
          allergies: ''
        })
        const newToken = regResponse.data.token
        localStorage.setItem('token', newToken)
        setToken(newToken)
        return newToken
      } catch (regError) {
        console.error('Ошибка регистрации:', regError)
        setMessage('Не удалось войти или зарегистрироваться.')
        return null
      }
    }
  }

  useEffect(() => {
    const fetchProfile = async (authToken) => {
      try {
        const response = await axios.get('/api/profile/', {
          headers: { Authorization: `Token ${authToken}` } 
        })
        
        if (response.data.goal) setGoal(response.data.goal)
        
        if (response.data.allergies) {
          if (typeof response.data.allergies === 'string') {
            setAllergies(response.data.allergies.split(',').map(s => s.trim()).filter(Boolean))
          } else if (Array.isArray(response.data.allergies)) {
            setAllergies(response.data.allergies)
          }
        }
        setMessage('') 
      } catch (error) {
        console.error('Ошибка загрузки профиля:', error)
        if (error.response && error.response.status === 401) {
           // Если токен просрочен или неверен, пробуем войти заново
           localStorage.removeItem('token')
           setToken('')
           const newToken = await login()
           if (newToken) fetchProfile(newToken)
           else setLoading(false)
        } else {
           setMessage('Не удалось загрузить профиль.')
           setLoading(false)
        }
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchProfile(token)
    } else {
      login().then(newToken => {
        if (newToken) fetchProfile(newToken)
        else setLoading(false)
      })
    }
  }, [token])

  const toggleAllergy = (value) => {
    if (allergies.includes(value)) {
      setAllergies(allergies.filter((a) => a !== value))
    } else {
      setAllergies([...allergies, value])
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    
    try {
      const allergiesString = allergies.join(', ')

      await axios.patch('/api/profile/', 
        { 
          goal, 
          allergies: allergiesString 
        },
        { headers: { Authorization: `Token ${token}` } }
      )
      setMessage('Профиль успешно сохранен!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Ошибка сохранения:', error)
      setMessage('Ошибка при сохранении.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-4 text-center">Загрузка профиля...</div>

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-6">Мой профиль</h1>

      {message && (
        <div className={`p-3 mb-4 rounded ${message.includes('успешно') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message}
        </div>
      )}

      <div className="mb-6">
        <h2 className="font-semibold mb-2">Моя цель:</h2>
        <div className="flex flex-col gap-2">
          {GOALS.map((g) => (
            <label key={g.value} className="flex items-center gap-2">
              <input
                type="radio"
                name="goal"
                value={g.value}
                checked={goal === g.value}
                onChange={(e) => setGoal(e.target.value)}
                className="w-4 h-4 text-green-600"
              />
              {g.label}
            </label>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h2 className="font-semibold mb-2">Аллергии и ограничения:</h2>
        <div className="flex flex-col gap-2">
          {ALLERGIES.map((a) => (
            <label key={a.value} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={allergies.includes(a.value)}
                onChange={() => toggleAllergy(a.value)}
                className="w-4 h-4 text-green-600 rounded"
              />
              {a.label}
            </label>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
      >
        {saving ? 'Сохранение...' : 'Сохранить настройки'}
      </button>
    </div>
  )
}