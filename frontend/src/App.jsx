import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Fridge from './pages/Fridge'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Recipes from './pages/Recipes'
import ShoppingList from './pages/ShoppingList'
import RecipeDetail from './pages/RecipeDetail' // 1. ДОБАВЛЯЕМ ИМПОРТ

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/fridge" element={<Fridge />} />
        <Route path="/recipes" element={<Recipes />} />
        
        <Route path="/recipes/:id" element={<RecipeDetail />} />
        
        <Route path="/shopping-list" element={<ShoppingList />} />
      </Route>
    </Routes>
  )
}