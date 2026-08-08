import { useEffect, useState } from 'react'



function Pantry(){
    const [pantryItems, setPantryItems] = useState([]);
const [name, setName] = useState('');
const [expiryDate, setExpiryDate] = useState('');
    useEffect(() => {
        fetch('/api/pantry')
        .then(rec => rec.json())
        .then(rec => {setPantryItems(rec.message)})})
    async function handleAddItem() {
        const data = await fetch('/api/pantry', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
                },
            body: JSON.stringify({name: name, expiryDate: expiryDate})
    }).then(() => {
        fetch('/api/pantry')
        .then(rec => rec.json())
        .then(rec => {setPantryItems(rec.message)})})
}
    return(
        <div>
            <input value={name} onChange={(e)=> setName(e.target.value)} placeholder="Enter item name:"></input>
            <br/>
            <label>Expiry date: </label>
            <input value={expiryDate} onChange={(e)=> setExpiryDate(e.target.value)} type="date" placeholder="Enter item expiry date:"></input>
            <button onClick={handleAddItem}>Add item</button>
            <ul>
                {pantryItems.map((e) => (<li key={e._id}><p>{e.name}</p><p>{e.expiryDate}</p></li>))}


            </ul>
        </div>




    )


    }




export default Pantry
