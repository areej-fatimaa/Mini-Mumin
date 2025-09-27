'use client'
import { useRouter } from "next/router";
import CollectionManager from "@/components/CollectionManager";
import ChildAccountManager from "@/components/parentalDashboard/ChildAccountManager";
import { useAuth } from "@/contexts/AuthContext";
import tailwindClasses from "@/tailwindClasses";

export default function ManagePage() {
    const router = useRouter();
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!user) {
        router.push('/Login');
        return null;
    }

    // Check if user is admin (you can modify this check based on your admin criteria)
    const isAdmin = user.email === 'affan.bb7@gmail.com' || user.email === 'affan@gmail.com';

    return (
        <div className="min-h-screen p-4">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">
                        {isAdmin ? 'Database Management' : 'Child Accounts'}
                    </h1>
                    <button 
                        onClick={() => router.push('/')}
                        className={tailwindClasses.button}
                    >
                        Back to Home
                    </button>
                </div>
                {isAdmin ? <CollectionManager /> : <ChildAccountManager />}
            </div>
        </div>
    );
} 