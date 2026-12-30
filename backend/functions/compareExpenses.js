const AWS = require('aws-sdk');
const { extractUserId } = require('./extractIds');

const dynamoDb = new AWS.DynamoDB.DocumentClient();

const compareExpenses = async (event) => {
    try {
        const userId = extractUserId(event);
        const { startDate1, endDate1, startDate2, endDate2 } = JSON.parse(event.body);

        if (!startDate1 || !endDate1 || !startDate2 || !endDate2) {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: 'Missing required date parameters' }),
            };
        }

        // Query expenses for the user
        const params = {
            TableName: 'Expenses',
            IndexName: 'userId-index',
            KeyConditionExpression: 'userId = :userId',
            ExpressionAttributeValues: {
                ':userId': userId,
            },
        };

        const { Items } = await dynamoDb.query(params).promise();

        // Filter expenses for month 1
        const month1Expenses = Items.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate >= new Date(startDate1) && expenseDate <= new Date(endDate1);
        });

        // Filter expenses for month 2
        const month2Expenses = Items.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate >= new Date(startDate2) && expenseDate <= new Date(endDate2);
        });

        return {
            statusCode: 200,
            body: JSON.stringify({
                month1: month1Expenses,
                month2: month2Expenses,
            }),
        };
    } catch (error) {
        console.error('Error comparing expenses:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Error comparing expenses', error: error.message }),
        };
    }
};

module.exports = { compareExpenses };
