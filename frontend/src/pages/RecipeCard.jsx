import { Link } from 'react-router-dom'

export default function RecipeCard({ recipe }) {
  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="glass-card hover-lift p-4 flex flex-col justify-between h-full text-inherit no-underline"
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-lg leading-tight text-gray-900">{recipe.title}</h3>
          <span className="text-2xl">🍲</span>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-gray-600 mb-4">
          <span className="bg-green-50 text-green-800 px-2 py-1 rounded-lg border border-green-100">
            ⏱ {recipe.cooking_time} мин
          </span>
          {recipe.calories != null && (
            <span className="bg-green-50 text-green-800 px-2 py-1 rounded-lg border border-green-100">
              🔥 {Math.round(recipe.calories)} ккал
            </span>
          )}
          {recipe.difficulty && (
            <span className="bg-green-50 text-green-800 px-2 py-1 rounded-lg border border-green-100">
              ⭐ {recipe.difficulty}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-green-700 font-semibold text-sm pt-2 border-t border-green-100">
        <span>Открыть рецепт</span>
        <span>→</span>
      </div>
    </Link>
  )
}