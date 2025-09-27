import { NextResponse } from 'next/server';
import { CosmosClient } from "@azure/cosmos";
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.CONNECTION_STRING;
const client = connectionString ? new CosmosClient(connectionString) : null;

const DATABASE_NAME = "mini-mumin-db";

// Helper function to get container
async function getContainer(collectionId: string) {
    if (!client) throw new Error("Client not initialized");
    const { database } = await client.databases.createIfNotExists({ id: DATABASE_NAME });
    const { container } = await database.containers.createIfNotExists({
        id: collectionId,
        partitionKey: { paths: ['/id'] }
    });
    return container;
}

// GET - List all items in collection
export async function GET(
    request: Request,
    { params }: { params: { collectionId: string } }
) {
    if (!connectionString || !client) {
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const container = await getContainer(params.collectionId);
        const { resources } = await container.items.readAll().fetchAll();
        console.log("here")
        return NextResponse.json({ success: true, data: resources });
    } catch (error) {
        console.error("Error fetching items:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to fetch items",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}

// POST - Create new item in collection
export async function POST(
    request: Request,
    { params }: { params: { collectionId: string } }
) {
    if (!connectionString || !client) {
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const body = await request.json();
        const container = await getContainer(params.collectionId);
        
        // Ensure item has an ID
        const item = {
            ...body,
            id: body.id || crypto.randomUUID()
        };

        const { resource } = await container.items.create(item);
        return NextResponse.json({ success: true, data: resource });
    } catch (error) {
        console.error("Error creating item:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to create item",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
} 