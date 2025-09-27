import { CosmosClient } from "@azure/cosmos";
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const connectionString = process.env.CONNECTION_STRING;

if (!connectionString) {
    throw new Error("Cosmos DB connection string is not defined in environment variables");
}

const client = new CosmosClient(connectionString);

export async function testCosmosConnection() {
    try {
        // Get the database account information
        const { resource: account } = await client.getDatabaseAccount();
        return {
            success: true,
            message: "Successfully connected to Cosmos DB",
            account: account
        };
    } catch (error) {
        console.error("Error connecting to Cosmos DB:", error);
        return {
            success: false,
            message: "Failed to connect to Cosmos DB",
            error: error instanceof Error ? error.message : "Unknown error"
        };
    }
} 