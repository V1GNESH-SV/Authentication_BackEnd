require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors('http://localhost:3000'));

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true, useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error', err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/messages', () => console.log('Messages route'));

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
app.get("/se", async (req, res) => {  
  res.send("API is running...");
});
