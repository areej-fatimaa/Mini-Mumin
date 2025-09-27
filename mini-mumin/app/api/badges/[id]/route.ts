import { NextResponse } from 'next/server';
import { CosmosClient } from '@azure/cosmos';

const cosmosClient = new CosmosClient(process.env.CONNECTION_STRING!);
const databaseId = process.env.DATABASE_NAME!; 
const containerId = 'Badges'; 

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const database = cosmosClient.database(databaseId);
        const container = database.container(containerId);

        // Query for badge using badgeId field
        const querySpec = {
            query: "SELECT * FROM c WHERE c.badgeId = @badgeId",
            parameters: [{ name: "@badgeId", value: params.id }]
        };

        const { resources } = await container.items.query(querySpec).fetchAll();
        const badge = resources[0];

        if (!badge) {
            return NextResponse.json({ success: false, error: 'Badge not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: badge });
    } catch (error) {
        console.error('Error fetching badge:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch badge' },
            { status: 500 }
        );
    }
}