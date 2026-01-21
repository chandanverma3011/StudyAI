const cron = require('node-cron');
const { processTriggers } = require('./notificationService');

const initScheduler = () => {
    console.log('Notification Scheduler: Initialized (Hourly Check)');

    // Run every hour on the hour
    cron.schedule('0 * * * *', () => {
        console.log('Notification Scheduler: Running hourly triggers check...');
        processTriggers();
    });

    // Run once at startup to catch anything immediate
    processTriggers();
};

module.exports = { initScheduler };
