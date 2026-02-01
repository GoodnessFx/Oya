import client from 'prom-client';

// Create a Registry
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'oya-whatsapp-assistant',
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Define custom metrics
export const metrics = {
  // HTTP Request Duration
  httpRequestDurationMicroseconds: new client.Histogram({
    name: 'http_request_duration_ms',
    help: 'Duration of HTTP requests in ms',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [50, 100, 200, 300, 400, 500, 1000, 2000, 5000],
  }),

  // WhatsApp Messages
  whatsappMessagesReceived: new client.Counter({
    name: 'whatsapp_messages_received_total',
    help: 'Total number of WhatsApp messages received',
    labelNames: ['type'], // text, image, audio, etc.
  }),

  // Claude API
  claudeTokensUsed: new client.Counter({
    name: 'claude_tokens_used_total',
    help: 'Total tokens used by Claude API',
    labelNames: ['type'], // input, output
  }),
  
  claudeApiLatency: new client.Histogram({
    name: 'claude_api_latency_ms',
    help: 'Latency of Claude API calls in ms',
    buckets: [500, 1000, 2000, 5000, 10000, 30000],
  }),

  // Queue
  jobsProcessed: new client.Counter({
    name: 'jobs_processed_total',
    help: 'Total number of jobs processed',
    labelNames: ['queue', 'status'],
  }),
};

// Register custom metrics
Object.values(metrics).forEach((metric) => register.registerMetric(metric as any));

export const getMetrics = async () => {
  return register.metrics();
};

export const getContentType = () => {
  return register.contentType;
};
