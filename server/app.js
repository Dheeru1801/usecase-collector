const express = require('express');

const authRoutes = require('./routes/auth.routes');
const ideaRoutes = require('./routes/idea.routes');

const app = express();

app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    service: 'ai-usecase-portal-api',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', ideaRoutes);

app.use((request, response) => {
  response.status(404).json({
    message: `Route ${request.method} ${request.originalUrl} was not found.`,
  });
});

module.exports = app;
