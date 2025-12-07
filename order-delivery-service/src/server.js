const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// connect
mongoose.connect(process.env.MONGO_URI, { })
  .then(()=> console.log('Order Service connected to MongoDB'))
  .catch(err => { console.error(err); process.exit(1); });

// routes
app.use('/api/orders', require('./routes/orderRoutes'));

// health
app.get('/', (req,res) => res.send('Order Service running'));

const PORT = process.env.PORT || 4100;
app.listen(PORT, () => console.log(`Order Service listening on ${PORT}`));
