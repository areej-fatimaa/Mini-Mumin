import { NextResponse } from 'next/server';
import { CosmosClient } from "@azure/cosmos";
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.CONNECTION_STRING;
const client = connectionString ? new CosmosClient(connectionString) : null;

const DATABASE_NAME = process.env.DATABASE_NAME || "mini-mumin-db";
const CONTAINER_NAME = "UserData";

async function getContainer() {
    if (!client) throw new Error("Client not initialized");
    console.log("Creating/Getting database:", DATABASE_NAME);
    const { database } = await client.databases.createIfNotExists({
        id: DATABASE_NAME
    });
    console.log("Creating/Getting container:", CONTAINER_NAME);
    const { container } = await database.containers.createIfNotExists({
        id: CONTAINER_NAME,
        partitionKey: { paths: ['/id'] }
    });
    return container;
}

export async function POST(request: Request) {
    if (!connectionString || !client) {
        console.error("Connection string or client not found");
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const body = await request.json();
        const { userId, email, role } = body;

        console.log("Received request to create user data for userId:", userId, "email:", email, "role:", role);

        if (!userId) {
            console.error("No userId provided in request");
            return NextResponse.json(
                { success: false, message: "User ID is required" },
                { status: 400 }
            );
        }

        console.log("Getting container...");
        const container = await getContainer();
        console.log("Container retrieved successfully");
        
        // Check if user already exists by querying with userId field
        try {
            console.log("Checking if user exists...");
            const querySpec = {
                query: "SELECT * FROM c WHERE c.userId = @userId",
                parameters: [{ name: "@userId", value: userId }]
            };
            const { resources: existingUsers } = await container.items.query(querySpec).fetchAll();
            
            if (existingUsers.length > 0) {
                console.log("User already exists:", existingUsers[0]);
                return NextResponse.json({
                    success: true,
                    message: "User already exists",
                    data: existingUsers[0]
                });
            }
        } catch (error) {
            console.log("Error checking existing user:", error);
        }

        console.log("User doesn't exist, creating new document...");
        const userData = {
            userId: userId,
            email: email,
            role: role || 'user', // Default to 'user' if no role provided
            childAccounts: {}, // Empty dictionary for child accounts
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };
        console.log("Creating user document with data:", userData);
        
        try {
            const result = await container.items.create(userData);
            console.log("User document created successfully:", result);

            return NextResponse.json({
                success: true,
                message: "User data created successfully",
                data: result.resource
            });
        } catch (createError) {
            console.error("Error creating user document:", createError);
            return NextResponse.json({
                success: false,
                message: "Failed to create user document",
                error: createError instanceof Error ? createError.message : "Unknown error"
            }, { status: 500 });
        }
    } catch (error) {
        console.error("Error handling user data:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to handle user data",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}

// GET - Check container status
export async function GET() {
    if (!connectionString || !client) {
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        console.log("Getting container for GET request...");
        const container = await getContainer();
        console.log("Container retrieved successfully");
        
        console.log("Fetching all items...");
        const { resources: items } = await container.items.readAll().fetchAll();
        console.log("Found items:", items);
        
        return NextResponse.json({
            success: true,
            message: "Container exists",
            containerName: CONTAINER_NAME,
            itemCount: items.length,
            items: items
        });
    } catch (error) {
        console.error("Error checking container:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to check container",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}

// PUT - Update child accounts for a user
export async function PUT(request: Request) {
    if (!connectionString || !client) {
        console.error("Connection string or client not found");
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const body = await request.json();
        const { userId, childId, points, badges, themes } = body;

        console.log("Received request to update child properties for userId:", userId, "childId:", childId);

        if (!userId || !childId) {
            console.error("Missing required fields");
            return NextResponse.json(
                { success: false, message: "User ID and child ID are required" },
                { status: 400 }
            );
        }

        console.log("Getting container...");
        const container = await getContainer();
        console.log("Container retrieved successfully");

        // Find the user document
        const querySpec = {
            query: "SELECT * FROM c WHERE c.userId = @userId",
            parameters: [{ name: "@userId", value: userId }]
        };
        const { resources: users } = await container.items.query(querySpec).fetchAll();

        if (users.length === 0) {
            console.error("User not found");
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        const user = users[0];
        console.log("Found user:", user);

        // Check if child exists
        if (!user.childAccounts || !user.childAccounts[childId]) {
            console.error("Child account not found");
            return NextResponse.json(
                { success: false, message: "Child account not found" },
                { status: 404 }
            );
        }

        // Update child properties
        const childAccount = user.childAccounts[childId];
        const updatedChildAccount = {
            ...childAccount,
            points: points !== undefined ? childAccount.points + points : childAccount.points,
            badges: badges !== undefined ? badges : childAccount.badges,
            themes: themes !== undefined ? themes : childAccount.themes
        };

        // Update the child account in user document
        const updatedChildAccounts = {
            ...user.childAccounts,
            [childId]: updatedChildAccount
        };

        const updatedUser = {
            ...user,
            childAccounts: updatedChildAccounts
        };

        try {
            const result = await container.item(user.id, user.id).replace(updatedUser);
            console.log("Child properties updated successfully:", result);

            return NextResponse.json({
                success: true,
                message: "Child properties updated successfully",
                data: {
                    childId,
                    ...updatedChildAccount
                }
            });
        } catch (updateError) {
            console.error("Error updating child properties:", updateError);
            return NextResponse.json({
                success: false,
                message: "Failed to update child properties",
                error: updateError instanceof Error ? updateError.message : "Unknown error"
            }, { status: 500 });
        }
    } catch (error) {
        console.error("Error handling child properties update:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to handle child properties update",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}

// DELETE - Remove a child account
export async function DELETE(request: Request) {
    if (!connectionString || !client) {
        console.error("Connection string or client not found");
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const body = await request.json();
        const { userId, childId } = body;

        console.log("Received request to delete child account for userId:", userId, "childId:", childId);

        if (!userId || !childId) {
            console.error("Missing required fields");
            return NextResponse.json(
                { success: false, message: "User ID and child ID are required" },
                { status: 400 }
            );
        }

        console.log("Getting container...");
        const container = await getContainer();
        console.log("Container retrieved successfully");

        // Find the user document
        const querySpec = {
            query: "SELECT * FROM c WHERE c.userId = @userId",
            parameters: [{ name: "@userId", value: userId }]
        };
        const { resources: users } = await container.items.query(querySpec).fetchAll();

        if (users.length === 0) {
            console.error("User not found");
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        const user = users[0];
        console.log("Found user:", user);

        // Remove the child account
        const remainingChildAccounts = { ...user.childAccounts };
        delete remainingChildAccounts[childId];

        // Update the user document
        const updatedUser = {
            ...user,
            childAccounts: remainingChildAccounts
        };

        try {
            const result = await container.item(user.id, user.id).replace(updatedUser);
            console.log("Child account deleted successfully:", result);

            return NextResponse.json({
                success: true,
                message: "Child account deleted successfully",
                data: result.resource
            });
        } catch (updateError) {
            console.error("Error deleting child account:", updateError);
            return NextResponse.json({
                success: false,
                message: "Failed to delete child account",
                error: updateError instanceof Error ? updateError.message : "Unknown error"
            }, { status: 500 });
        }
    } catch (error) {
        console.error("Error handling child account deletion:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to handle child account deletion",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}

// PATCH - Add a new child account
export async function PATCH(request: Request) {
    if (!connectionString || !client) {
        console.error("Connection string or client not found");
        return NextResponse.json(
            { success: false, message: "Connection string not found" },
            { status: 500 }
        );
    }

    try {
        const body = await request.json();
        const { userId, childName } = body;

        console.log("Received request to add child account for userId:", userId, "childName:", childName);

        if (!userId || !childName) {
            console.error("Missing required fields");
            return NextResponse.json(
                { success: false, message: "User ID and child name are required" },
                { status: 400 }
            );
        }

        console.log("Getting container...");
        const container = await getContainer();
        console.log("Container retrieved successfully");

        // Find the user document
        const querySpec = {
            query: "SELECT * FROM c WHERE c.userId = @userId",
            parameters: [{ name: "@userId", value: userId }]
        };
        const { resources: users } = await container.items.query(querySpec).fetchAll();

        if (users.length === 0) {
            console.error("User not found");
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        const user = users[0];
        console.log("Found user:", user);

        // Generate a unique child ID
        const childId = `${userId}_${Date.now()}`;

        // Create new child account data
        const childData = {
            name: childName,
            points: 0,
            badges: "",
            themes: "default,dark,sepia"
        };

        // Update the child accounts
        const updatedChildAccounts = {
            ...user.childAccounts,
            [childId]: childData
        };

        // Update the user document
        const updatedUser = {
            ...user,
            childAccounts: updatedChildAccounts
        };

        try {
            const result = await container.item(user.id, user.id).replace(updatedUser);
            console.log("Child account added successfully:", result);

            return NextResponse.json({
                success: true,
                message: "Child account added successfully",
                data: {
                    childId,
                    ...childData
                }
            });
        } catch (updateError) {
            console.error("Error adding child account:", updateError);
            return NextResponse.json({
                success: false,
                message: "Failed to add child account",
                error: updateError instanceof Error ? updateError.message : "Unknown error"
            }, { status: 500 });
        }
    } catch (error) {
        console.error("Error handling child account addition:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to handle child account addition",
            error: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
} 