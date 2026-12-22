const mongoose = require('mongoose')

const pantrySchema = new mongoose.Schema({
   name: { type: String, required: true, trim: true, lowercase: true, unique: true },
   addedDate: Date,
   expiryDate: Date
})

module.exports = mongoose.model('Pantry', pantrySchema);