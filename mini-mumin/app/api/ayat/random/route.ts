import { NextResponse } from 'next/server';
import { CosmosClient } from '@azure/cosmos';

const client = new CosmosClient(process.env.CONNECTION_STRING!);
const database = client.database(process.env.DATABASE_NAME || "mini-mumin-db"); // Replace with your database name
const container = database.container('Ayaat');

export async function GET() {
    try {
        const { resources } = await container.items.query("SELECT VALUE COUNT(1) FROM c").fetchAll();
        const count = resources[0];
        const randomOffset = Math.floor(Math.random() * count);
        
        const querySpec = {
            query: "SELECT * FROM c OFFSET @offset LIMIT 1",
            parameters: [{ name: "@offset", value: randomOffset }]
        };
        
        const { resources: ayatResources } = await container.items.query(querySpec).fetchAll();
        const ayat = ayatResources[0];
        
        if (!ayat) {
            return NextResponse.json({ success: false, error: 'No ayat found' }, { status: 404 });
        }

        const [surahName, ayatNumber] = ayat.surah_ayat.match(/([^0-9]+)(\d+)/)?.slice(1) || [];
        return NextResponse.json({ 
            success: true, 
            data: {
                ...ayat,
                parsedSurah: surahName,
                parsedAyat: ayatNumber
            }
        });
    } catch (error) {
        console.error('Error fetching random ayat:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch random ayat' },
            { status: 500 }
        );
    }
}