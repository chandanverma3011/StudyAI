const app = require('./app');
const { initScheduler } = require('./services/scheduler');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    // Start background tasks
    initScheduler();
});
