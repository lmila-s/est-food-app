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

  const login = async () => {
    setMessage('Вы не авторизованы. Пожалуйста, войдите в систему.')
    return null
  }

  useEffect(() => {
    const fetchProfile = async (authToken) => {
      try {
        const response = await axios.get('/api/profile/', {
          headers: { Authorization: `Token ${authToken}` },
        })

        if (response.data.goal) setGoal(response.data.goal)

        if (response.data.allergies) {
          if (typeof response.data.allergies === 'string') {
            setAllergies(
              response.data.allergies.split(',').map(s => s.trim()).filter(Boolean)
            )
          } else if (Array.isArray(response.data.allergies)) {
            setAllergies(response.data.allergies)
          }
        }
        setMessage('')
      } catch (error) {
        console.error('Ошибка загрузки профиля:', error)
        if (error.response && error.response.status === 401) {
          const newToken = await login()
          if (newToken) fetchProfile(newToken)
        } else {
          setMessage('Не удалось загрузить профиль.')
        }
      } finally {
        setLoading(false)
      }
    }

    if (token) fetchProfile(token)
    else login().then(newToken => { if (newToken) fetchProfile(newToken); else setLoading(false) })
  }, [token])

  const toggleAllergy = (value) => {
    if (allergies.includes(value)) setAllergies(allergies.filter(a => a !== value))
    else setAllergies([...allergies, value])
  }

  const handleSave = async () => {
    setSaving(true); setMessage('')
    try {
      const allergiesString = allergies.join(', ')
      await axios.patch('/api/profile/',
        { goal, allergies: allergiesString },
        { headers: { Authorization: `Token ${token}` } }
      )
      setMessage('Профиль успешно сохранен!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Ошибка сохранения:', error)
      setMessage('Ошибка при сохранении.')
    } finally { setSaving(false) }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] fade-in">
        <div className="spinner"></div>
        <p className="mt-4 text-gray-600">Загрузка профиля...</p>
      </div>
    )
  }

  return (
    <div className="max-w-md md:max-w-3xl mx-auto fade-in">
      <div className="text-center mb-4">
        <div className="text-5xl mb-2">👤</div>
      </div>

      {message && (
        <div className={`p-3 mb-4 rounded-xl text-sm ${message.includes('успешно') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="glass-card p-5">
          <h2 className="font-semibold mb-3">Моя цель:</h2>
          <div className="flex flex-col gap-3">
            {GOALS.map((g) => (
              <label key={g.value} className={`flex items-center gap-3 cursor-pointer p-3 rounded-xl border transition-all ${goal === g.value ? 'border-green-400 bg-green-50' : 'border-transparent bg-white/60'}`}>
                <input type="radio" name="goal" value={g.value}
                  checked={goal === g.value} onChange={e => setGoal(e.target.value)}
                  className="w-4 h-4 text-green-600" />
                <span className="font-medium">{g.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="glass-card p-5">
          <h2 className="font-semibold mb-3">Аллергии и ограничения:</h2>
          <div className="flex flex-col gap-3">
            {ALLERGIES.map((a) => (
              <label key={a.value} className={`flex items-center gap-3 cursor-pointer p-3 rounded-xl border transition-all ${allergies.includes(a.value) ? 'border-green-400 bg-green-50' : 'border-transparent bg-white/60'}`}>
                <input type="checkbox" checked={allergies.includes(a.value)}
                  onChange={() => toggleAllergy(a.value)}
                  className="w-4 h-4 text-green-600 rounded" />
                <span className="font-medium">{a.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <button onClick={handleSave} disabled={saving}
        className="btn-primary w-full py-3 font-semibold disabled:opacity-50">
        {saving ? 'Сохранение...' : 'Сохранить настройки'}
      </button>
    </div>
  )
}