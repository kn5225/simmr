const path = require('path');
const absolutePath = path.join(__dirname, '.env');
require('dotenv').config({ path: absolutePath });
const express = require('express')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const axios = require('axios')
const mongoose = require('mongoose')
mongoose.connect(process.env.MONGODB_URI)
.then(() => {console.log('Connected to MongoDB!')})
.catch((error) => {console.log(error)})
const Order = require('./models/Order')
const Pantry = require('./models/Pantry')
const app = express()
const port = 3001


app.use(express.json())

app.get('/api/recipes', async (req, res) => {
    try{
    const response = await axios.get('https://api.spoonacular.com/recipes/complexSearch', 
        {params: {apiKey: process.env.SPOONACULAR_API_KEY,query: req.query.query}})
    res.json({message: response.data})
    }
    catch(error) {
        console.log(error.message)
        res.status(500).send('API call failed')
    }

    })
app.get('/api/recipe/:id', async (req, res) => {
    try{
    const response = await axios.get(`https://api.spoonacular.com/recipes/${req.params.id}/information`, 
        {params: {apiKey: process.env.SPOONACULAR_API_KEY}})
    res.json({message: response.data.extendedIngredients})
    }
    catch(error) {
        console.log(error.message)
        res.status(500).send('API call failed')
    }})

app.post('/api/checkout', async (req,res) => {
    try{
    const session = await stripe.checkout.sessions.create({
        success_url: 'http://localhost:5173/success',
        cancel_url: 'http://localhost:5173/cancel',
        line_items: req.body.cart.map(ingredient => ({
            price_data: {
            currency: 'usd',
            product_data: {name: `${ingredient.originalName}`},
            unit_amount: 100,
    }, quantity: Math.round(ingredient.amount) || 1, 

})),
    mode: 'payment',
    })
    const neworder = await Order.create({
        items: req.body.cart
    })
    res.json({url: session.url})
    
}
    catch(error){
        console.log(error.message)
        res.status(500).send('API call failed')
}
    })

app.get('/api/recipe/:id/instructions', async (req,res) => {
   try{
    const response = await axios.get(`https://api.spoonacular.com/recipes/${req.params.id}/analyzedInstructions`, 
        {params: {apiKey: process.env.SPOONACULAR_API_KEY}})
    res.json({message: response.data})
    }
    catch(error) {
        console.log(error.message)
        res.status(500).send('API call failed')}})

app.post('/api/pantry', async (req, res) => {
    try {
        const name = String(req.body.name ?? '').trim().toLowerCase()
        const expiryDate = new Date(req.body.expiryDate)

        if (name.length > 50 || !/^\p{L}[\p{L}\s'-]*$/u.test(name)) {
            return res.status(400).json({ error: 'Name can only contain letters, spaces, hyphens and apostrophes' })
        }
        if (isNaN(expiryDate.getTime())) {
            return res.status(400).json({ error: 'Invalid expiry date' })
        }
        if (await Pantry.findOne({ name })) {
            return res.status(409).json({ error: `${name} is already in your pantry` })
        }

        const newPantry = await Pantry.create({ name, expiryDate })
        res.json({ message: newPantry })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'That item is already in your pantry' })
        }
        console.log(error.message)
        res.status(500).json({ error: 'Could not add item' })
    }
})

app.get('/api/pantry', async (req,res) => {
   try{
    const pantryItems = await Pantry.find({})
    res.json({message: pantryItems})
    }
    catch(error) {
        console.log(error.message)
        res.status(500).send('API call failed')}})

app.get('/api/pantry/expiring', async (req, res) => {
    const dateToday = new Date()
    dateToday.setUTCHours(0, 0, 0, 0)
    const dateNextWeek = new Date(dateToday)
    dateNextWeek.setUTCDate(dateToday.getUTCDate() + 7);
    try{
        const expiring = await Pantry.find({
            expiryDate: { $gte: dateToday, $lte: dateNextWeek}
        })
        const expiringItems = expiring.map(e => e.name).join(',')
        if (expiringItems.length === 0){
            return res.json({message: {results: []}})
        }
            const response = await axios.get('https://api.spoonacular.com/recipes/complexSearch', 
            {params: {apiKey: process.env.SPOONACULAR_API_KEY, includeIngredients: expiringItems}})
        res.json({message: response.data})
    }
    catch(error) {
        console.log(error.message)
        res.status(500).send('API call failed')}
})
app.delete('/api/pantry/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: 'Invalid item id' })
        }
        const deleted = await Pantry.findByIdAndDelete(req.params.id)
        if (!deleted) {
            return res.status(404).json({ error: 'Item not found' })
        }
        res.json({ message: deleted })
    } catch (error) {
        console.log(error.message)
        res.status(500).json({ error: 'Could not delete item' })
    }
})
app.listen(port, () => {
    console.log(`Server running on port ${port}`)
    })


