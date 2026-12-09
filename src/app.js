require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

const studentRoutes = require('./routes/studentRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const app = express();
app.use(express.json());

connectDB();

app.get('/', (req, res) => {
  res.json({ message: 'Server is running!' });
});

app.use('/api/students', studentRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/attendance', attendanceRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));