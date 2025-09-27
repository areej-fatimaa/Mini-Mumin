import { NextResponse } from 'next/server';
import { CosmosClient } from '@azure/cosmos';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.CONNECTION_STRING;
const client = connectionString ? new CosmosClient(connectionString) : null;
const DATABASE_NAME = process.env.DATABASE_NAME || 'mini-mumin-db';
const CONTAINER_NAME = 'UserData';

async function getContainer() {
  if (!client) throw new Error('Client not initialized');
  const { database } = await client.databases.createIfNotExists({ id: DATABASE_NAME });
  const { container } = await database.containers.createIfNotExists({
    id: CONTAINER_NAME,
    partitionKey: { paths: ['/id'] },
  });
  return container;
}

export async function POST(request: Request) {
  if (!connectionString || !client) {
    return NextResponse.json({ success: false, message: 'Connection error' }, { status: 500 });
  }

  try {
    const { email } = await request.json();
    if (!email) return NextResponse.json({ success: false, message: 'Email required' }, { status: 400 });

    const container = await getContainer();
    const query = {
      query: 'SELECT * FROM c WHERE c.userId = @userId',
      parameters: [{ name: '@userId', value: email }],
    };
    const { resources } = await container.items.query(query).fetchAll();

    if (resources.length === 0) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const user = resources[0];
    const updatedUser = { ...user, subbed: true };
    const result = await container.item(user.id, user.id).replace(updatedUser);

    return NextResponse.json({ success: true, message: 'User subscribed', data: result.resource });
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Failed to subscribe', error: err }, { status: 500 });
  }
}
