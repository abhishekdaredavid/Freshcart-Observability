require('dotenv').config();
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');

// Elastic Cloud OTLP Exporter Setup
const traceExporter = new OTLPTraceExporter({
  url: `${process.env.ELASTIC_APM_URL}/v1/traces`, // Adding /v1/traces is required for HTTP
  headers: {
    Authorization: `Bearer ${process.env.ELASTIC_APM_TOKEN}`,
  },
});

const sdk = new NodeSDK({
  traceExporter: traceExporter,
  instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();
console.log('OpenTelemetry connected to Elastic Cloud successfully.');