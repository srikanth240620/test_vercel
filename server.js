require('dotenv').config();

const path = require('path');
const express = require('express');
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

// Routes (MongoDB disabled — home page renders without a database)
app.use('/', emailRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).redirect('/');
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
