
const express = require('express');
const cors = require('cors');

require('./db');

const categoriesRouter = require('./routes/categories');
const transactionsRouter = require('./routes/transactions');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: 'Zen-Money API is running'
    });
});

app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
