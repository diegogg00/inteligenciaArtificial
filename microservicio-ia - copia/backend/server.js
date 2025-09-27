const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 4000;

// Middlewares
app.use(cors({
  origin: 'http://localhost:3000',  // Permite conexiones desde tu frontend
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'microservicio-ia-backend',
    timestamp: new Date().toISOString()
  });
});

// Endpoint para probar sin n8n
app.get('/api/test', (req, res) => {
  res.json({ 
    message: '¡Backend funcionando correctamente!',
    success: true 
  });
});

// Endpoint para el agente IA (placeholder por ahora)
app.post('/api/ask', async (req, res) => {
  try {
    const { question } = req.body;
    
    console.log('📨 Pregunta recibida en backend:', question);
    
    if (!question) {
      return res.status(400).json({
        success: false,
        error: 'La pregunta es requerida'
      });
    }

    // Por ahora devolvemos una respuesta de prueba
    // Luego conectaremos con n8n
    const mockResponse = {
      success: true,
      answer: `Esta es una respuesta de prueba. Pregunta: "${question}". Pronto se conectará con n8n.`,
      sessionId: 'test-session'
    };
    
    res.json(mockResponse);

  } catch (error) {
    console.error(' Error en /api/ask:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// Endpoint para citas (placeholder)
app.post('/api/appointments', (req, res) => {
  const { name, email, date, service } = req.body;
  
  console.log(' Cita recibida:', { name, email, date });
  
  res.json({
    success: true,
    message: 'Cita agendada exitosamente (modo prueba)',
    appointmentId: `test-${Date.now()}`
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error global:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor'
  });
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend API corriendo en http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Test endpoint: http://localhost:${PORT}/api/test`);
});