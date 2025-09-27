import { NextResponse } from 'next/server';
import { CosmosClient } from "@azure/cosmos";
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.CONNECTION_STRING;
const client = connectionString ? new CosmosClient(connectionString) : null;

const DATABASE_NAME = process.env.DATABASE_NAME || "mini-mumin-db";

// Helper function to get database
async function getDatabase() {
    if (!client) throw new Error("Client not initialized");
    const { database } = await client.databases.createIfNotExists({
        id: DATABASE_NAME
    });
    return database;
}

// GET - List all collections
export async function GET() {
    if (!connectionString || !client) {
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const database = await getDatabase();
        const { resources: containers } = await database.containers.readAll().fetchAll();
        
        const collections = containers.map(container => ({
            id: container.id,
            partitionKey: container.partitionKey?.paths?.[0] || '/id'
        }));

        return NextResponse.json({ success: true, data: collections });
    } catch (error) {
        console.error("Error fetching collections:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to fetch collections",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}

// POST - Create new collection
export async function POST(request: Request) {
    if (!connectionString || !client) {
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const body = await request.json();
        const { id, partitionKey } = body;

        if (!id || !partitionKey) {
            return NextResponse.json(
                { success: false, message: "Collection ID and partition key are required" },
                { status: 400 }
            );
        }

        const database = await getDatabase();
        const { container } = await database.containers.createIfNotExists({
            id,
            partitionKey: { paths: [partitionKey] }
        });

        return NextResponse.json({
            success: true,
            data: {
                id: container.id,
                partitionKey: partitionKey
            }
        });
    } catch (error) {
        console.error("Error creating collection:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to create collection",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
} 