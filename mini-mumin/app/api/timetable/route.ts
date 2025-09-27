import { NextResponse } from "next/server";
import { CosmosClient } from "@azure/cosmos";
import { getCookie } from "@/Functions/cookies/cookieAbstractions"; 

const connectionString = process.env.CONNECTION_STRING!;
const databaseId = process.env.DATABASE_NAME!;
const timetableContainerId = process.env.COSMOS_TIMETABLE_CONTAINER_ID!;
const usersContainerId = process.env.COSMOS_USERS_CONTAINER_ID!;

if (!connectionString || !databaseId || !timetableContainerId || !usersContainerId) {
    throw new Error("Missing required environment variables for CosmosDB.");
}

const client = new CosmosClient( connectionString );
const database = client.database(databaseId);
const timetableContainer = database.container(timetableContainerId);
const usersContainer = database.container(usersContainerId);

// Function to get the UserId using the token
async function getUserIdFromToken(token: string) {
    try {
        const { resources } = await usersContainer.items
            .query({
                query: "SELECT c.UserId FROM c WHERE c.token = @token",
                parameters: [{ name: "@token", value: token }],
            })
            .fetchAll();

        return resources.length ? resources[0].UserId : null;
    } catch (error) {
        console.error("Error fetching UserId from token:", error);
        return null;
    }
}

// Fetch User Tasks
async function getUserTasks(userId: string) {
    try {
        const { resources } = await timetableContainer.items
            .query({
                query: "SELECT * FROM c WHERE c.userId = @userId",
                parameters: [{ name: "@userId", value: userId }],
            })
            .fetchAll();

        return resources.length > 0 ? resources[0] : null;
    } catch (error) {
        console.error("Error fetching user tasks:", error);
        return null;
    }
}

// POST: Create or Update User's Tasks
export async function POST(req: Request) {
    try {
        const body: { uid: string; tasks: Record<string, unknown> } = await req.json();
        const token = body.uid;

        if (!token) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        // Fetch the user's existing tasks
        let user = await getUserTasks(token);

        // If the user doesn't exist, create a new user document
        if (!user) {
            user = { userId: token, token, tasks: {} };
        }

        // Merge the new tasks with the existing tasks
        user.tasks = { ...user.tasks, ...body.tasks };

        // Save the updated user document to the database
        await timetableContainer.items.upsert(user);
        console.log("Data saved to Cosmos DB");

        return NextResponse.json({ success: true, data: user.tasks });
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error("POST Error:", error.message);
        } else {
            console.error("POST Error:", error);
        }
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}

// GET: Retrieve User Tasks
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const token = searchParams.get("uid");

        if (!token) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const userTasks = await getUserTasks(token);

        // If no tasks exist, return an empty object
        return NextResponse.json({ success: true, data: userTasks?.tasks || {} });
    } catch (error) {
        console.error("GET Error:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}

// DELETE: Remove a Task by Key
export async function DELETE(req: Request) {
    try {
        const body = await req.json();
        const { taskKey } = body;
        const token = getCookie("token");

        if (!token || !taskKey) {
            return NextResponse.json({ success: false, error: "Unauthorized or taskKey missing" }, { status: 400 });
        }

        const userId = await getUserIdFromToken(token);
        if (!userId) {
            return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        }

        const user = await getUserTasks(userId);
        if (!user || !user.tasks[taskKey]) {
            return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
        }

        delete user.tasks[taskKey];

        await timetableContainer.items.upsert({ id: userId, userId, tasks: user.tasks });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("DELETE Error:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}

// PUT: Replace a Task Completely
export async function PUT(req: Request) {
    try {
        const { taskKey, taskValue } = await req.json();
        const token = getCookie("token");

        if (!token || !taskKey || !taskValue) {
            return NextResponse.json({ success: false, error: "Unauthorized or Missing required fields" }, { status: 400 });
        }

        const userId = await getUserIdFromToken(token);
        if (!userId) {
            return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        }

        const user = await getUserTasks(userId);
        user.tasks[taskKey] = taskValue;

        await timetableContainer.items.upsert(user);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("PUT Error:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}

// PATCH: Update Specific Task Fields
export async function PATCH(req: Request) {
    try {
        const { taskKey, taskUpdates } = await req.json();
        const token = getCookie("token");

        if (!token || !taskKey || !taskUpdates) {
            return NextResponse.json({ success: false, error: "Unauthorized or Missing required fields" }, { status: 400 });
        }

        const userId = await getUserIdFromToken(token);
        if (!userId) {
            return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        }

        const user = await getUserTasks(userId);
        if (!(taskKey in user.tasks)) {
            return NextResponse.json({ success: false, error: "Task not found" }, { status: 404 });
        }

        user.tasks[taskKey] = { ...user.tasks[taskKey], ...taskUpdates };

        await timetableContainer.items.upsert(user);

        return NextResponse.json({ success: true, updatedTask: user.tasks[taskKey] });
    } catch (error) {
        console.error("PATCH Error:", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
