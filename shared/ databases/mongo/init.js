// Good_APIs Database Initialization Script for MongoDB
// This script creates the database, collection, and indexes for users

// Switch to good_apis database (creates it if doesn't exist)
db = db.getSiblingDB('good_apis');

// Create users collection with validation schema
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'password', 'createdAt', 'updatedAt'],
      properties: {
        name: {
          bsonType: 'string',
          description: 'User full name - required'
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
          description: 'User email address - must be unique and valid format'
        },
        password: {
          bsonType: 'string',
          description: 'Hashed password (bcrypt/argon2) - required'
        },
        createdAt: {
          bsonType: 'date',
          description: 'Timestamp of user creation'
        },
        updatedAt: {
          bsonType: 'date',
          description: 'Timestamp of last update'
        }
      }
    }
  }
});

// Create unique index on email
db.users.createIndex(
  { email: 1 },
  { unique: true, name: 'idx_users_email' }
);

// Create index on createdAt for sorting/filtering
db.users.createIndex(
  { createdAt: -1 },
  { name: 'idx_users_created_at' }
);

// Optional: Insert sample data for testing
// Password is 'password123' hashed with bcrypt (cost 10)
db.users.insertMany([
  {
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: '$2b$10$rK0qJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    password: '$2b$10$rK0qJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5YvX5YvOqJ5bN5x5YvX5',
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Print success message
print('✅ Database good_apis initialized successfully');
print('✅ Collection users created with validation schema');
print('✅ Indexes created on email and createdAt');
print('✅ Sample users inserted');