const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const applications = require('./routes/applications');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/applications', applications);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
