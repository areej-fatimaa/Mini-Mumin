// app/api/qaida/route.ts

import { NextResponse } from 'next/server';
import { CosmosClient } from '@azure/cosmos';

const cosmosClient = new CosmosClient(process.env.CONNECTION_STRING!);
const databaseId = process.env.DATABASE_NAME!;
const containerId = 'UserData';

async function getUserData(token: string) {
    const container = cosmosClient.database(databaseId).container(containerId);

    const querySpec = {
        query: "SELECT * FROM c WHERE c.userId = @userId",
        parameters: [{ name: "@userId", value: token }]
    };

    const { resources } = await container.items.query(querySpec).fetchAll();
    return resources[0]; // Return the first result as the user data
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function updateUserData(userData: any) {
    const container = cosmosClient.database(databaseId).container(containerId);
    await container.item(userData.id, userData.id).replace(userData);
}

export async function GET(request: Request) {
    try {
        const { token, childName } = await request.json();

        if (!token || !childName) {
            return NextResponse.json({ success: false, error: 'User ID and child name are required' }, { status: 400 });
        }

        const userData = await getUserData(token);

        if (!userData) {
            return NextResponse.json({ success: false, error: 'User data not found' }, { status: 404 });
        }

        // Find the qaidaProgress for the child
        const qaidaProgress = userData.qaidaProgress ? userData.qaidaProgress[childName] : null;

        if (!qaidaProgress) {
            return NextResponse.json({ success: false, error: 'Qaida progress not found for the child' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            data: { qaidaProgress }
        });
    } catch (error) {
        console.error('Error fetching qaida progress:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch qaida progress' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { token, childName, newLetterId, totalLetters } = await request.json();

        if (!token || !childName || !newLetterId || !totalLetters) {
            return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
        }

        const userData = await getUserData(token);

        if (!userData) {
            return NextResponse.json({ success: false, error: 'User data not found' }, { status: 404 });
        }

        // Initialize qaidaProgress if not already present
        if (!userData.qaidaProgress) {
            userData.qaidaProgress = {};
        }

        // Initialize child's progress if not present
        if (!userData.qaidaProgress[childName]) {
            userData.qaidaProgress[childName] = {
                lettersMemorized: [],
                totalLetters
            };
        }

        const childProgress = userData.qaidaProgress[childName];

        // Avoid duplicates
        if (!childProgress.lettersMemorized.includes(newLetterId)) {
            childProgress.lettersMemorized.push(newLetterId);
        }

        // Ensure totalLetters is up to date
        childProgress.totalLetters = totalLetters;

        // Update user data in Cosmos DB
        await updateUserData(userData);

        return NextResponse.json({
            success: true,
            data: { qaidaProgress: childProgress }
        });
    } catch (error) {
        console.error('Error updating qaida progress:', error);
        return NextResponse.json({ success: false, error: 'Failed to update qaida progress' }, { status: 500 });
    }
}


