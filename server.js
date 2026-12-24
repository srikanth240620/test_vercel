require('dotenv').config();

const path = require('path');
const express = require('express');
const connectDB = require('./config/db');
const emailRoutes = require('./routes/emailRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

// View engine setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connect to MongoDB before handling dynamic routes (serverless-safe)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    res.status(500).send('Database connection error.1222');
  }
});

// Routes
app.use('/', emailRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).redirect('/');
});

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error(`MongoDB connection error: ${error.message}`);
      process.exit(1);
    });
}

module.exports = app;
