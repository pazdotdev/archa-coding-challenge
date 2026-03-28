import {useState} from 'react'
import {useCategories} from './hooks/useCategories'
import {useCodes} from './hooks/useCodes'
import {CategoryList} from './components/CategoryList'
import {CodeList} from './components/CodeList'
import './App.css'

function App() {
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)
    const {categories, loading, error, addCategory, editCategory} = useCategories()
    const {codes, loading: codesLoading, error: codesError, addCode, editCode} = useCodes(selectedCategoryId)

    const selectedCategory = categories.find((c) => c.id === selectedCategoryId) ?? null

    return (
        <div className="app">
            <h1>Expense Manager</h1>
            <div className="panels">
                <CategoryList
                    categories={categories}
                    loading={loading}
                    error={error}
                    selectedId={selectedCategoryId}
                    onSelect={setSelectedCategoryId}
                    onAdd={addCategory}
                    onEdit={editCategory}
                />
                {selectedCategory ? (
                    <CodeList
                        category={selectedCategory}
                        codes={codes}
                        loading={codesLoading}
                        error={codesError}
                        onAdd={addCode}
                        onEdit={editCode}
                    />
                ) : (
                    <div className="panel panel-placeholder">
                        <p>Select a category to view its codes.</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default App
