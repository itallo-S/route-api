// MongoDB initialization script
db = db.getSiblingDB('route_db');

// Create collections
db.createCollection('users');
db.createCollection('runs');

// Create indexes
db.users.createIndex({ "email": 1 }, { unique: true });
db.runs.createIndex({ "userId": 1 });
db.runs.createIndex({ "dateTimeUtc": -1 });

print('Database initialized successfully');
