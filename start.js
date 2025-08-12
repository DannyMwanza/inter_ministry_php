const { testConnection, initDatabase } = require('./config/database');

async function startApplication() {
    try {
        console.log('🚀 Starting Inter-Ministry Data Exchange System...');
        
        // Test database connection
        console.log('📊 Testing database connection...');
        await testConnection();
        
        // Initialize database tables
        console.log('🗄️ Initializing database tables...');
        await initDatabase();
        
        // Start the server
        console.log('🌐 Starting web server...');
        require('./server.js');
        
    } catch (error) {
        console.error('❌ Failed to start application:', error.message);
        process.exit(1);
    }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

// Start the application
startApplication(); 