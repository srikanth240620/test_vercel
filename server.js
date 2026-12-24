require('dotenv').config();
const path = require('path');
const express = require('express');
const emailRoutes = require('./routes/emailRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 4002;

// View engine setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', emailRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
