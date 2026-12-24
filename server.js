if (!process.env.VERCEL) {
  require('dotenv').config();
}

const path = require('path');
const express = require('express');
const ejs = require('ejs');
const emailRoutes = require('./routes/emailRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 4002;

// Production hardening
app.disable('x-powered-by');
app.set('trust proxy', 1);

// View engine setup (EJS)
app.engine('ejs', ejs.__express);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', emailRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render('index', {
    status: { type: 'error', message: 'Page not found.' },
    formData: { email: '', subject: '', message: '' },
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).render('index', {
    status: { type: 'error', message: 'Something went wrong. Please try again.' },
    formData: { email: '', subject: '', message: '' },
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
