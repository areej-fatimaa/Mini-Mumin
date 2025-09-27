import { NextResponse } from 'next/server';
import { CosmosClient } from '@azure/cosmos';

const cosmosClient = new CosmosClient(process.env.CONNECTION_STRING!);
const databaseId = process.env.DATABASE_NAME!; 
const containerId = 'UserData';

export async function POST(request: Request) {
    try {
        const { childName, theme, token, points } = await request.json();
        if (!token) {
            return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 401 });
        }

        if (!childName) {
            return NextResponse.json({ success: false, error: 'Child name is required' }, { status: 400 });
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

        const childAccountKey = Object.keys(userData.childAccounts).find(
            key => userData.childAccounts[key].name === childName
        );

        if (!childAccountKey) {
            return NextResponse.json({ success: false, error: 'Child account not found' }, { status: 404 });
        }

        const childAccount = userData.childAccounts[childAccountKey];



        if (theme !== undefined) {
            const currentThemes = childAccount.themes ? childAccount.themes : "default,dark,sepia";
            childAccount.themes = currentThemes+ ","+theme;
            if(childAccount.points < points){
                return NextResponse.json(
                    {failure: "Not enough points"},{status: 406}
                )
            }
            childAccount.points -= points;
        }
        await container.item(userData.id, userData.id).replace(userData);

        return NextResponse.json({ success: true, data: userData });
    } catch (error) {
        console.error('Error updating rewards:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update rewards' },
            { status: 500 }
        );
    }
}