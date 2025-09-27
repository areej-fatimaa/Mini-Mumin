import { NextResponse } from 'next/server';
import { CosmosClient } from '@azure/cosmos';

const client = new CosmosClient(process.env.CONNECTION_STRING!);
const databaseId = process.env.DATABASE_NAME!; 
const containerId = 'Badges'; 

export async function GET() {
    try {
        const database = client.database(databaseId);
        const container = database.container(containerId);

        // Query all badges
        const { resources: badges } = await container.items
            .query('SELECT * FROM c')
            .fetchAll();

        return NextResponse.json({
            success: true,
            data: badges
        });
    } catch (error) {
        console.error('Error fetching badges:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to fetch badges'
        }, { status: 500 });
    }
}