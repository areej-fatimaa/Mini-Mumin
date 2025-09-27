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

// DELETE - Delete item from collection
export async function DELETE(
    request: Request,
    { params }: { params: { collectionId: string; itemId: string } }
) {
    if (!connectionString || !client) {
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const container = await getContainer(params.collectionId);
        await container.item(params.itemId, params.itemId).delete();
        return NextResponse.json({ success: true, message: "Item deleted successfully" });
    } catch (error) {
        console.error("Error deleting item:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to delete item",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
} 