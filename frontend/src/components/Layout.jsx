import { NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/', label: 'Главная', end: true },
  { to: '/fridge', label: 'Холодильник' },
  { to: '/recipes', label: 'Рецепты' },
  { to: '/shopping-list', label: 'Покупки' }, // Добавлена новая кнопка
  { to: '/profile', label: 'Профиль' },
]

export default function Layout() {
  return (
    <div className="min-h-screen bg-green-50 text-gray-800">
      <main className="p-4 pb-20">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 inset-x-0 flex border-t bg-white">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              'flex-1 py-3 text-center text-sm ' +
              (isActive ? 'font-bold text-green-700' : 'text-gray-500')
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}