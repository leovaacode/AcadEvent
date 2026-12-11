import express from 'express';

const app = express();

app.use(express.json());

app.get('/api/v1', (req, res) => {
  return res.status(200).json({
    name: 'AcadEvent',
    version: '1.0.0',
    description: 'API de gerenciamento de eventos acadêmicos',
  });
});

app.get('/api/v1/health', (req, res) => {
  return res.status(200).json({
    status: 'ok',
    message: 'API funcionando corretamente',
  });
});

app.use((req, res) => {
  return res.status(404).json({
    error: 'Rota não encontrada',
  });
});

export default app;
