export default function RecipeCard({ recipe }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
      {/* Заглушка вместо фото */}
      <div className="h-40 bg-green-100 flex items-center justify-center text-green-800">
        Фото блюда
      </div>
      
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-bold text-lg mb-2">{recipe.name}</h3>
        
        <p className="text-sm text-gray-600 mb-1">
          Время: {recipe.cooking_time_minutes || recipe.time} мин.
        </p>

        {recipe.missing_products_count !== undefined && (
          <p className={`text-sm mt-auto font-semibold ${recipe.missing_products_count === 0 ? 'text-green-600' : 'text-orange-500'}`}>
            {recipe.missing_products_count === 0 
              ? 'Есть все ингредиенты!' 
              : `Не хватает: ${recipe.missing_products_count} шт.`}
          </p>
        )}
      </div>
    </div>
  )
}