const bcrypt = require('bcryptjs');
const { 
    sequelize, 
    testConnection, 
    syncDatabase, 
    closeConnection,
    Ministry, 
    User, 
    DataRequest, 
    AccessLog 
} = require('./models');

// Sample data for ministries
const ministriesData = [
    {
        name: 'MoHA',
        description: 'Ministry of Home Affairs - Responsible for internal security, immigration, and civil registration'
    },
    {
        name: 'MoH',
        description: 'Ministry of Health - Responsible for public health, medical services, and healthcare policy'
    },
    {
        name: 'MoE',
        description: 'Ministry of Education - Responsible for education policy, schools, and academic standards'
    },
    {
        name: 'MoFA',
        description: 'Ministry of Foreign Affairs - Responsible for international relations and diplomatic affairs'
    }
];

// Sample data requests
const dataRequestsData = [
    {
        from_ministry_id: 1, // MoHA
        to_ministry_id: 2,   // MoH
        request_type: 'document',
        purpose: 'Request for health statistics data for population analysis and security planning',
        record_id: 'REQ001',
        status: 'pending'
    },
    {
        from_ministry_id: 2, // MoH
        to_ministry_id: 3,   // MoE
        request_type: 'dataset',
        purpose: 'Sharing student health records for school health programs and vaccination tracking',
        record_id: 'REQ002',
        status: 'approved'
    },
    {
        from_ministry_id: 3, // MoE
        to_ministry_id: 4,   // MoFA
        request_type: 'report',
        purpose: 'Educational statistics for international cooperation and student exchange programs',
        record_id: 'REQ003',
        status: 'pending'
    },
    {
        from_ministry_id: 4, // MoFA
        to_ministry_id: 1,   // MoHA
        request_type: 'form',
        purpose: 'Visa application data for security clearance and background verification',
        record_id: 'REQ004',
        status: 'completed'
    },
    {
        from_ministry_id: 1, // MoHA
        to_ministry_id: 3,   // MoE
        request_type: 'document',
        purpose: 'Request for student enrollment data for national security assessment',
        record_id: 'REQ005',
        status: 'pending'
    },
    {
        from_ministry_id: 2, // MoH
        to_ministry_id: 1,   // MoHA
        request_type: 'dataset',
        purpose: 'Population health data for emergency response planning',
        record_id: 'REQ006',
        status: 'approved'
    }
];

// Sample access logs
const accessLogsData = [
    { user_id: 1, request_id: 1, action: 'create' },
    { user_id: 1, request_id: 2, action: 'view' },
    { user_id: 1, request_id: 3, action: 'view' },
    { user_id: 1, request_id: 4, action: 'view' },
    { user_id: 1, request_id: 5, action: 'create' },
    { user_id: 1, request_id: 6, action: 'view' }
];

// Seed function
const seedDatabase = async () => {
    try {
        console.log('🌱 Starting database seeding...');

        // Test connection
        await testConnection();

        // Sync database (create tables)
        await syncDatabase(false); // Don't force recreate tables

        // Clear existing data (optional - comment out if you want to preserve existing data)
        console.log('🗑️ Clearing existing data...');
        await AccessLog.destroy({ where: {} });
        await DataRequest.destroy({ where: {} });
        await User.destroy({ where: {} });
        await Ministry.destroy({ where: {} });

        // Insert ministries
        console.log('🏛️ Creating ministries...');
        const ministries = await Ministry.bulkCreate(ministriesData);
        console.log(`✅ Created ${ministries.length} ministries`);

        // Create admin user for MoHA (ministry_id = 1)
        console.log('👤 Creating admin user for MoHA...');
        const adminPassword = 'admin123';
        const passwordHash = await bcrypt.hash(adminPassword, 12);
        
        const adminUser = await User.create({
            username: 'admin_moha',
            password_hash: passwordHash,
            ministry_id: 1, // MoHA
            role: 'admin'
        });
        console.log(`✅ Created admin user: ${adminUser.username} (Password: ${adminPassword})`);

        // Create additional sample users for each ministry
        console.log('👥 Creating additional sample users...');
        const sampleUsers = [
            {
                username: 'health_officer',
                password_hash: await bcrypt.hash('health123', 12),
                ministry_id: 2, // MoH
                role: 'data_officer'
            },
            {
                username: 'education_admin',
                password_hash: await bcrypt.hash('edu123', 12),
                ministry_id: 3, // MoE
                role: 'ministry_admin'
            },
            {
                username: 'foreign_viewer',
                password_hash: await bcrypt.hash('foreign123', 12),
                ministry_id: 4, // MoFA
                role: 'viewer'
            }
        ];

        const users = await User.bulkCreate(sampleUsers);
        console.log(`✅ Created ${users.length} additional users`);

        // Insert data requests
        console.log('📋 Creating data requests...');
        const dataRequests = await DataRequest.bulkCreate(dataRequestsData);
        console.log(`✅ Created ${dataRequests.length} data requests`);

        // Insert access logs
        console.log('📝 Creating access logs...');
        const accessLogs = await AccessLog.bulkCreate(accessLogsData);
        console.log(`✅ Created ${accessLogs.length} access logs`);

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('\n📊 Summary:');
        console.log(`   Ministries: ${ministries.length}`);
        console.log(`   Users: ${users.length + 1}`); // +1 for admin
        console.log(`   Data Requests: ${dataRequests.length}`);
        console.log(`   Access Logs: ${accessLogs.length}`);

        console.log('\n🔑 Login Credentials:');
        console.log('   Admin (MoHA): admin_moha / admin123');
        console.log('   Health Officer: health_officer / health123');
        console.log('   Education Admin: education_admin / edu123');
        console.log('   Foreign Viewer: foreign_viewer / foreign123');

        console.log('\n🏛️ Ministry IDs:');
        ministries.forEach(ministry => {
            console.log(`   ${ministry.id}: ${ministry.name} - ${ministry.description}`);
        });

    } catch (error) {
        console.error('❌ Database seeding failed:', error);
        throw error;
    } finally {
        await closeConnection();
    }
};

// Run seeding if this file is executed directly
if (require.main === module) {
    seedDatabase()
        .then(() => {
            console.log('✅ Seeding process completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Seeding process failed:', error);
            process.exit(1);
        });
}

module.exports = { seedDatabase }; 