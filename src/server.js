const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const connectDatabase = require('./utils/connectDatabase');
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});
app.get('/teachers', (_req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'teachers.html')));

app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error.' });
});

const port = process.env.PORT || 3000;

connectDatabase()
  .then(() => {
    app.listen(port, () => console.log(`Server ready at http://localhost:${port}`));
  })
  .catch((error) => {
    console.error(`Could not start the API: ${error.message}`);
    process.exit(1);
  });
