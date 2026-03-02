import mongoose from 'mongoose';
import { Assignment } from '../models/Assignment.js';
import { connectMongo } from '../config/mongo.js';
import dotenv from 'dotenv';

dotenv.config();

const assignments = [
    {
        title: 'City Order Summary',
        description: 'Easy',
        question:
            'Return each city with total completed revenue and order count. Sort by revenue descending.',
        sampleTables: [
            {
                tableName: 'customers',
                columns: [
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'full_name', dataType: 'TEXT' },
                    { columnName: 'city', dataType: 'TEXT' },
                    { columnName: 'signup_date', dataType: 'DATE' }
                ],
                rows: [
                    { customer_id: 1, full_name: 'Aarav Shah', city: 'Mumbai', signup_date: '2024-01-12' },
                    { customer_id: 2, full_name: 'Maya Gupta', city: 'Delhi', signup_date: '2024-02-05' },
                    { customer_id: 3, full_name: 'Riya Das', city: 'Bengaluru', signup_date: '2024-03-01' },
                    { customer_id: 4, full_name: 'Kabir Rao', city: 'Mumbai', signup_date: '2024-03-18' }
                ]
            },
            {
                tableName: 'orders',
                columns: [
                    { columnName: 'order_id', dataType: 'INTEGER' },
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'total_amount', dataType: 'NUMERIC' },
                    { columnName: 'status', dataType: 'TEXT' },
                    { columnName: 'created_at', dataType: 'DATE' }
                ],
                rows: [
                    { order_id: 1, customer_id: 1, total_amount: 1200.0, status: 'completed', created_at: '2024-04-01' },
                    { order_id: 2, customer_id: 2, total_amount: 650.0, status: 'completed', created_at: '2024-04-05' },
                    { order_id: 3, customer_id: 1, total_amount: 340.0, status: 'pending', created_at: '2024-04-07' },
                    { order_id: 4, customer_id: 3, total_amount: 1990.0, status: 'completed', created_at: '2024-04-10' },
                    { order_id: 5, customer_id: 4, total_amount: 450.0, status: 'cancelled', created_at: '2024-04-11' }
                ]
            }
        ],
        expectedOutput: {
            type: 'table',
            value: [
                { city: 'Bengaluru', completed_revenue: 1990.0, completed_orders: 1 },
                { city: 'Mumbai', completed_revenue: 1200.0, completed_orders: 1 },
                { city: 'Delhi', completed_revenue: 650.0, completed_orders: 1 }
            ]
        }
    },
    {
        title: 'Customer Lookup',
        description: 'Easy',
        question:
            'Find all customers who signed up after January 31, 2024. Return their full name, city, and signup date. Sort by signup_date ascending.',
        sampleTables: [
            {
                tableName: 'customers',
                columns: [
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'full_name', dataType: 'TEXT' },
                    { columnName: 'city', dataType: 'TEXT' },
                    { columnName: 'signup_date', dataType: 'DATE' }
                ],
                rows: [
                    { customer_id: 1, full_name: 'Aarav Shah', city: 'Mumbai', signup_date: '2024-01-12' },
                    { customer_id: 2, full_name: 'Maya Gupta', city: 'Delhi', signup_date: '2024-02-05' },
                    { customer_id: 3, full_name: 'Riya Das', city: 'Bengaluru', signup_date: '2024-03-01' },
                    { customer_id: 4, full_name: 'Kabir Rao', city: 'Mumbai', signup_date: '2024-03-18' },
                    { customer_id: 5, full_name: 'Priya Sharma', city: 'Chennai', signup_date: '2024-01-20' }
                ]
            }
        ],
        expectedOutput: {
            type: 'table',
            value: [
                { full_name: 'Maya Gupta', city: 'Delhi', signup_date: '2024-02-05' },
                { full_name: 'Riya Das', city: 'Bengaluru', signup_date: '2024-03-01' },
                { full_name: 'Kabir Rao', city: 'Mumbai', signup_date: '2024-03-18' }
            ]
        }
    },
    {
        title: 'Top Spenders',
        description: 'Medium',
        question:
            'Find the top 3 customers by total spending across all orders (regardless of status). Return their full name and total_spent. Sort by total_spent descending.',
        sampleTables: [
            {
                tableName: 'customers',
                columns: [
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'full_name', dataType: 'TEXT' },
                    { columnName: 'city', dataType: 'TEXT' },
                    { columnName: 'signup_date', dataType: 'DATE' }
                ],
                rows: [
                    { customer_id: 1, full_name: 'Aarav Shah', city: 'Mumbai', signup_date: '2024-01-12' },
                    { customer_id: 2, full_name: 'Maya Gupta', city: 'Delhi', signup_date: '2024-02-05' },
                    { customer_id: 3, full_name: 'Riya Das', city: 'Bengaluru', signup_date: '2024-03-01' },
                    { customer_id: 4, full_name: 'Kabir Rao', city: 'Mumbai', signup_date: '2024-03-18' },
                    { customer_id: 5, full_name: 'Priya Sharma', city: 'Chennai', signup_date: '2024-01-20' }
                ]
            },
            {
                tableName: 'orders',
                columns: [
                    { columnName: 'order_id', dataType: 'INTEGER' },
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'total_amount', dataType: 'NUMERIC' },
                    { columnName: 'status', dataType: 'TEXT' },
                    { columnName: 'created_at', dataType: 'DATE' }
                ],
                rows: [
                    { order_id: 1, customer_id: 1, total_amount: 1200.0, status: 'completed', created_at: '2024-04-01' },
                    { order_id: 2, customer_id: 2, total_amount: 650.0, status: 'completed', created_at: '2024-04-05' },
                    { order_id: 3, customer_id: 1, total_amount: 340.0, status: 'pending', created_at: '2024-04-07' },
                    { order_id: 4, customer_id: 3, total_amount: 1990.0, status: 'completed', created_at: '2024-04-10' },
                    { order_id: 5, customer_id: 4, total_amount: 450.0, status: 'cancelled', created_at: '2024-04-11' },
                    { order_id: 6, customer_id: 5, total_amount: 780.0, status: 'completed', created_at: '2024-04-12' },
                    { order_id: 7, customer_id: 2, total_amount: 2100.0, status: 'completed', created_at: '2024-04-15' },
                    { order_id: 8, customer_id: 3, total_amount: 560.0, status: 'pending', created_at: '2024-04-18' }
                ]
            }
        ],
        expectedOutput: {
            type: 'table',
            value: [
                { full_name: 'Maya Gupta', total_spent: 2750.0 },
                { full_name: 'Riya Das', total_spent: 2550.0 },
                { full_name: 'Aarav Shah', total_spent: 1540.0 }
            ]
        }
    },
    {
        title: 'Order Status Breakdown',
        description: 'Medium',
        question:
            'For each customer, count how many orders they have in each status (completed, pending, cancelled). Return full_name, completed_count, pending_count, and cancelled_count. Sort by full_name ascending.',
        sampleTables: [
            {
                tableName: 'customers',
                columns: [
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'full_name', dataType: 'TEXT' },
                    { columnName: 'city', dataType: 'TEXT' },
                    { columnName: 'signup_date', dataType: 'DATE' }
                ],
                rows: [
                    { customer_id: 1, full_name: 'Aarav Shah', city: 'Mumbai', signup_date: '2024-01-12' },
                    { customer_id: 2, full_name: 'Maya Gupta', city: 'Delhi', signup_date: '2024-02-05' },
                    { customer_id: 3, full_name: 'Riya Das', city: 'Bengaluru', signup_date: '2024-03-01' },
                    { customer_id: 4, full_name: 'Kabir Rao', city: 'Mumbai', signup_date: '2024-03-18' }
                ]
            },
            {
                tableName: 'orders',
                columns: [
                    { columnName: 'order_id', dataType: 'INTEGER' },
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'total_amount', dataType: 'NUMERIC' },
                    { columnName: 'status', dataType: 'TEXT' },
                    { columnName: 'created_at', dataType: 'DATE' }
                ],
                rows: [
                    { order_id: 1, customer_id: 1, total_amount: 1200.0, status: 'completed', created_at: '2024-04-01' },
                    { order_id: 2, customer_id: 2, total_amount: 650.0, status: 'completed', created_at: '2024-04-05' },
                    { order_id: 3, customer_id: 1, total_amount: 340.0, status: 'pending', created_at: '2024-04-07' },
                    { order_id: 4, customer_id: 3, total_amount: 1990.0, status: 'completed', created_at: '2024-04-10' },
                    { order_id: 5, customer_id: 4, total_amount: 450.0, status: 'cancelled', created_at: '2024-04-11' },
                    { order_id: 6, customer_id: 1, total_amount: 890.0, status: 'completed', created_at: '2024-04-14' },
                    { order_id: 7, customer_id: 2, total_amount: 320.0, status: 'pending', created_at: '2024-04-16' },
                    { order_id: 8, customer_id: 3, total_amount: 1100.0, status: 'cancelled', created_at: '2024-04-19' }
                ]
            }
        ],
        expectedOutput: {
            type: 'table',
            value: [
                { full_name: 'Aarav Shah', completed_count: 2, pending_count: 1, cancelled_count: 0 },
                { full_name: 'Kabir Rao', completed_count: 0, pending_count: 0, cancelled_count: 1 },
                { full_name: 'Maya Gupta', completed_count: 1, pending_count: 1, cancelled_count: 0 },
                { full_name: 'Riya Das', completed_count: 1, pending_count: 0, cancelled_count: 1 }
            ]
        }
    },
    {
        title: 'Monthly Revenue Report',
        description: 'Hard',
        question:
            'Calculate the total revenue from completed orders for each month. Return the month (as YYYY-MM text), monthly_revenue, and a running_total that sums revenue from the earliest month up to the current one. Sort by month ascending.',
        sampleTables: [
            {
                tableName: 'orders',
                columns: [
                    { columnName: 'order_id', dataType: 'INTEGER' },
                    { columnName: 'customer_id', dataType: 'INTEGER' },
                    { columnName: 'total_amount', dataType: 'NUMERIC' },
                    { columnName: 'status', dataType: 'TEXT' },
                    { columnName: 'created_at', dataType: 'DATE' }
                ],
                rows: [
                    { order_id: 1, customer_id: 1, total_amount: 1200.0, status: 'completed', created_at: '2024-01-15' },
                    { order_id: 2, customer_id: 2, total_amount: 650.0, status: 'completed', created_at: '2024-01-20' },
                    { order_id: 3, customer_id: 1, total_amount: 340.0, status: 'pending', created_at: '2024-02-05' },
                    { order_id: 4, customer_id: 3, total_amount: 1990.0, status: 'completed', created_at: '2024-02-10' },
                    { order_id: 5, customer_id: 4, total_amount: 450.0, status: 'cancelled', created_at: '2024-02-18' },
                    { order_id: 6, customer_id: 2, total_amount: 870.0, status: 'completed', created_at: '2024-03-01' },
                    { order_id: 7, customer_id: 1, total_amount: 2300.0, status: 'completed', created_at: '2024-03-15' },
                    { order_id: 8, customer_id: 3, total_amount: 560.0, status: 'completed', created_at: '2024-03-22' },
                    { order_id: 9, customer_id: 4, total_amount: 1100.0, status: 'pending', created_at: '2024-04-03' },
                    { order_id: 10, customer_id: 2, total_amount: 3200.0, status: 'completed', created_at: '2024-04-10' }
                ]
            }
        ],
        expectedOutput: {
            type: 'table',
            value: [
                { month: '2024-01', monthly_revenue: 1850.0, running_total: 1850.0 },
                { month: '2024-02', monthly_revenue: 1990.0, running_total: 3840.0 },
                { month: '2024-03', monthly_revenue: 3730.0, running_total: 7570.0 },
                { month: '2024-04', monthly_revenue: 3200.0, running_total: 10770.0 }
            ]
        }
    }
];

async function seed() {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ciphersqlstudio';

    try {
        await mongoose.connect(uri);
        console.log('Connected to MongoDB at', uri);

        await Assignment.deleteMany({});
        console.log('Cleared existing assignments.');

        const result = await Assignment.insertMany(assignments);
        console.log(`Seeded ${result.length} assignments.`);

        for (const doc of result) {
            console.log(`  [${doc.description}] ${doc.title}  →  ${doc._id}`);
        }
    } catch (error) {
        console.error('Seed failed:', error.message);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
