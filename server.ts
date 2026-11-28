import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const GATEWAY_SECRET = process.env.PAYMENT_GATEWAY_SECRET || crypto.randomBytes(32).toString('hex');

interface PaymentIntentRecord {
  intentId: string;
  amountPkr: number;
  method: string;
  customerEmail: string;
  description: string;
  referenceCode: string;
  signature: string;
  status: 'created' | 'confirmed';
  createdAt: string;
}

const paymentIntents = new Map<string, PaymentIntentRecord>();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'green-energy-skardu' });
  });

  app.post('/api/payments/create-intent', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const amountPkr = Number(body.amountPkr);
    const method = typeof body.method === 'string' ? body.method : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.slice(0, 180) : '';
    const description = typeof body.description === 'string' ? body.description.slice(0, 140) : 'Green Energy Skardu Deposit';

    if (!Number.isFinite(amountPkr) || amountPkr <= 0 || amountPkr > 50_000_000) {
      res.status(400).json({ error: 'Invalid payment amount.' });
      return;
    }

    if (!['jazzcash', 'easypaisa', 'bank_ibft', 'card'].includes(method)) {
      res.status(400).json({ error: 'Unsupported payment method.' });
      return;
    }

    const intentId = `pi_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const referenceCode = `GE-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const signature = crypto
      .createHmac('sha256', GATEWAY_SECRET)
      .update(`${intentId}:${amountPkr}:${method}:${referenceCode}`)
      .digest('hex')
      .slice(0, 24);

    const record: PaymentIntentRecord = {
      intentId,
      amountPkr: Math.round(amountPkr),
      method,
      customerEmail,
      description,
      referenceCode,
      signature,
      status: 'created',
      createdAt: new Date().toISOString(),
    };

    paymentIntents.set(intentId, record);

    res.json({
      intentId: record.intentId,
      referenceCode: record.referenceCode,
      signature: record.signature,
      amountPkr: record.amountPkr,
      method: record.method,
      sandboxMode: !process.env.PAYMENT_GATEWAY_SECRET,
    });
  });

  app.post('/api/payments/confirm', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const intentId = typeof body.intentId === 'string' ? body.intentId : '';
    const signature = typeof body.signature === 'string' ? body.signature : '';

    const record = paymentIntents.get(intentId);
    if (!record || record.signature !== signature) {
      res.status(400).json({ error: 'Payment verification signature mismatch.' });
      return;
    }

    record.status = 'confirmed';
    res.json({
      confirmed: true,
      intentId: record.intentId,
      referenceCode: record.referenceCode,
      amountPkr: record.amountPkr,
      method: record.method,
      verifiedAt: new Date().toISOString(),
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Green Energy Skardu server listening on port ${PORT}`);
  });
}

startServer();
