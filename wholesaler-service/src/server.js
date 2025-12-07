const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/wholesalerdb';
connectDB(MONGO_URI);

// routes
app.use('/api/wholesalers', require('./routes/wholesalerRoutes'));
app.use('/api/wholesaler-stock', require('./routes/stockRoutes'));
app.use('/api/supply-requests', require('./routes/requestRoutes'));

app.get('/', (req, res) => res.send('Wholesaler Service running'));

const PORT = process.env.PORT || 4004;
app.listen(PORT, () => console.log(`Wholesaler Service listening on ${PORT}`));
