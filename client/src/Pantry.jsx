import { useEffect, useState } from 'react'

function Pantry() {
  const [pantryItems, setPantryItems] = useState([])
  const [expiringRecipes, setExpiringRecipes] = useState([])
  const [name, setName] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [error, setError] = useState('')

  async function loadPantry() {
    const res = await fetch('/api/pantry')
    if (!res.ok) return
    const data = await res.json()
    setPantryItems(data.message)
  }

  async function loadExpiring() {
    const res = await fetch('/api/pantry/expiring')
    if (!res.ok) return
    const data = await res.json()
    setExpiringRecipes(data.message.results)
  }

  useEffect(() => {
    loadPantry()
    loadExpiring()
  }, [])

  async function handleAddItem() {
    const cleanName = name.trim()
    if (!cleanName || !expiryDate) return

    const res = await fetch('/api/pantry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, expiryDate })
    })
    if (!res.ok) {
        const data = await res.json()
        setError(data.error)
        return
    }
    setError('')
    await loadPantry()
    await loadExpiring()
    setName('')
    setExpiryDate('')
  }
  async function handleDelete(id) {
  const res = await fetch(`/api/pantry/${id}`, { method: 'DELETE' })
  if (!res.ok) return
  await loadPantry()
  await loadExpiring()
}

  return (
    <div>
      <label>Item name: </label>
      <input value={name} onChange={e => setName(e.target.value)} />
      <br />
      <label>Expiry date: </label>
      <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
      <button onClick={handleAddItem}>Add item</button>
      {error && <p>{error}</p>}
      <ul>
        {pantryItems.map(item => (
          <li key={item._id}>
            <p>{item.name}</p>
            <p>{new Date(item.expiryDate).toLocaleDateString('en-US', { timeZone: 'UTC' })}</p>
            <button onClick={() => handleDelete(item._id)}>Delete</button>
          </li>
        ))}
      </ul>

      <h2>Expiring soon</h2>
      {expiringRecipes.length === 0 ? (
        <p>Nothing expiring this week</p>
      ) : (
        expiringRecipes.map(recipe => (
          <div key={recipe.id}>
            <h3>{recipe.title}</h3>
            <img src={recipe.image} alt={recipe.title} />
          </div>
        ))
      )}
    </div>
  )
}

export default Pantry