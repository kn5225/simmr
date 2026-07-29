const mongoose = require('mongoose')

const pantrySchema = new mongoose.Schema({
   name: String,
   addedDate: Date,
   expiryDate: Date
})

module.exports = mongoose.model('Pantry', pantrySchema);