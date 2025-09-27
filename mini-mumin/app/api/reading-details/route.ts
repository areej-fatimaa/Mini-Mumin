import { NextResponse } from 'next/server';
import { CosmosClient } from '@azure/cosmos';

const cosmosClient = new CosmosClient(process.env.CONNECTION_STRING!);
const databaseId = process.env.DATABASE_NAME!;
const containerId = 'UserData';

export async function POST(request: Request) {
    try {
        const { childName, token, newReading } = await request.json();

        if (!token) {
            return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 401 });
        }

        if (!childName) {
            return NextResponse.json({ success: false, error: 'Child name is required' }, { status: 400 });
        }

        if (!newReading) {
            return NextResponse.json({ success: false, error: 'New reading is required' }, { status: 400 });
        }

        const container = cosmosClient.database(databaseId).container(containerId);

        // Query for user data using userId property (correct case)
        const querySpec = {
            query: "SELECT * FROM c WHERE c.userId = @userId",
            parameters: [{ name: "@userId", value: token }]
        };

        const { resources } = await container.items.query(querySpec).fetchAll();
        const userData = resources[0];

        if (!userData) {
            return NextResponse.json({ success: false, error: 'User data not found' }, { status: 404 });
        }

        // Find the child account by name in the childAccounts object
        const childAccountKey = Object.keys(userData.childAccounts).find(
            key => userData.childAccounts[key].name === childName
        );

        if (!childAccountKey) {
            return NextResponse.json({ success: false, error: 'Child account not found' }, { status: 404 });
        }

        const childAccount = userData.childAccounts[childAccountKey];

        // Update ReadingDetails
        childAccount.ReadingDetails = childAccount.ReadingDetails
            ? [...childAccount.ReadingDetails, newReading]
            : [newReading];

        // Update DaysReadConsecutively and LastReadDate
        const lastReadDate = new Date(childAccount.LastReadDate);
        const currentDate = new Date();
        const isConsecutive =
            lastReadDate &&
            currentDate.getDate() - lastReadDate.getDate() === 1 &&
            currentDate.getMonth() === lastReadDate.getMonth() &&
            currentDate.getFullYear() === lastReadDate.getFullYear();

        childAccount.DaysReadConsecutively = isConsecutive
            ? (childAccount.DaysReadConsecutively || 0) + 1
            : 1;

        childAccount.LastReadDate = currentDate.toISOString();

        // Update the entire user document
        await container.item(userData.id, userData.id).replace(userData);

        return NextResponse.json({ success: true, data: userData });
    } catch (error) {
        console.error('Error updating reading details:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update reading details' },
            { status: 500 }
        );
    }
}