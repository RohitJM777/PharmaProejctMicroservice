const express = require('express');
const http = require('http');
const bodyParser = require('body-parser');
const cors = require('cors');
const { PORT } = require('./config');
const { initSocket } = require('./sockets/socket');

const notifyRoutes = require('./routes/notifyRoutes');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '5mb' }));

app.use('/api/notify', notifyRoutes);

const server = http.createServer(app);
const io = initSocket(server);

server.listen(PORT, () => {
  console.log(`Notification Service listening on port ${PORT}`);
});
