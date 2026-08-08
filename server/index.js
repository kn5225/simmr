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

app.post('/api/pantry', async (req,res) => {
    try{
    const newpantry = await Pantry.create({
        name: req.body.name,
        expiryDate: req.body.expiryDate
    })
    res.json({message: newpantry})}
    catch(error){
        console.log(error.message)
        res.status(500).send('API call failed')}
}
    )

app.get('/api/pantry', async (req,res) => {
   try{
    const pantryItems = await Pantry.find({})
    res.json({message: pantryItems})
    }
    catch(error) {
        console.log(error.message)
        res.status(500).send('API call failed')}})

app.listen(port, () => {
    console.log(`Server running on port ${port}`)
    })
