import { NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/', label: 'Главная', end: true, icon: '🏠' },
  { to: '/fridge', label: 'Холодильник', icon: '🧊' },
  { to: '/recipes', label: 'Рецепты', icon: '🍽️' },
  { to: '/shopping-list', label: 'Покупки', icon: '🛒' },
  { to: '/profile', label: 'Профиль', icon: '👤' },
]

export default function Layout() {
  return (
    <div className="min-h-screen">
      <div className="topbar-wrap">
        <header className="topbar">
          <NavLink to="/" className="brand">
            <div className="mark">🥗</div>
            <h1>Есть<span>!</span></h1>
          </NavLink>

          <nav className="top-links">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                <span className="ico">{link.icon}</span>
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>
        </header>
      </div>

      <main className="p-4 md:px-8 pb-20 fade-in">
        <Outlet />
      </main>
    </div>
  )
}