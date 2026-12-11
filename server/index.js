require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./src/routes/authRoutes');
const incidentRoutes = require('./src/routes/incidentRoutes');
const deploymentRoutes = require('./src/routes/deploymentRoutes');
const userRoutes = require('./src/routes/userRoutes');
const { errorHandler, notFound } = require('./src/middleware/errorMiddleware');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'cloudops-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/deployments', deploymentRoutes);
app.use('/api/users', userRoutes);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB Atlas.');
  app.listen(port, () => console.log(`CloudOps API listening on port ${port}`));
}

startServer().catch(() => {
  console.error('Server startup failed. Check the database connection and required environment settings.');
  process.exit(1);
});

