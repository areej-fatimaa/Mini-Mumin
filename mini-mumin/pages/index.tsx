'use client'
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/contexts/AuthContext';
import { 
    BookOpenIcon, 
    MicrophoneIcon, 
    Cog6ToothIcon,
    ArrowRightIcon,
    ChatBubbleLeftRightIcon,
    ChevronDownIcon,
    SparklesIcon,
    CalendarIcon,
    ShoppingBagIcon,
} from '@heroicons/react/24/outline';
import UpgradeButton from '@/components/payment/upgradeButton';

import LoadingSpinner from '@/components/UI/LoadingSpinner';
import ThemeToggle from '@/components/Buttons/ThemeToggle';
import tailwindClasses from '@/tailwindClasses';
import { onPageLoadApplyTheme } from '@/Functions/ThemeApply';
import { setCookie, getCookie } from '@/Functions/cookies/cookieAbstractions';
import { User } from '@/Types/User';
import { GamepadIcon } from 'lucide-react';
import { Child } from '@/Types/Child';

interface Ayat {
    surah_ayat: string;
    Arabic: string;
    English: string;
    Urdu: string;
    parsedSurah: string;
    parsedAyat: string;
}

export default function Home() {
    const router = useRouter();
    const { user, logout } = useAuth();
    const [childAccounts, setChildAccounts] = useState<{ [key: string]: { name: string, themes:string } }>({});
    const [childAccountsRaw, setChildAccountsRaw] = useState<Child[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [selectedChild, setSelectedChild] = useState<string | null>(null);
    const [selectedAyat, setSelectedAyat] = useState<Ayat | null>(null);
    const [loadingAyat, setLoadingAyat] = useState(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const getRandomAccentColor = () => {
        const colors = ['bg-green-500', 'bg-purple-500', 'bg-blue-500', 'bg-orange-500', 'bg-red-500', 'bg-yellow-500'];
        return colors[Math.floor(Math.random() * colors.length)];
    };

    useEffect(() => {
        onPageLoadApplyTheme();
        fetchChildAccounts();
        const child = getCookie("child");
        if (child) {
            setSelectedChild(child);
        }
    }, []);

    useEffect(() => {
        fetchChildAccounts();
        const child = getCookie("child");
        if (child) {
            setSelectedChild(child);
        }
    }, [user]);

    const fetchChildAccounts = async () => {
        try {
            if (user === undefined)return;
            setIsLoading(true);
            const response = await fetch('/api/user-data');
            const data = await response.json();
            if (data.success) {
                const userData = data.items.find((item: User) => item.userId === user?.uid);
                if (userData && userData.childAccounts) {
                    setChildAccounts(userData.childAccounts);
                    const childAccountsArray = Object.values(userData.childAccounts) as Child[];
                    setChildAccountsRaw(childAccountsArray);
                } else {
                    console.log('No child accounts found for user: ', userData);
                }
            }
            setIsLoading(false);
        } catch (err) {
            console.error('Error fetching child accounts:', err);
        }
    };

    useEffect(() => {
        console.log('Child accounts state updated:', childAccounts);
    }, [childAccounts]);

    const handleChildSelect = (childName: string) => {
        setCookie("child", childName);
        const selectedChildThemes = childAccountsRaw.filter(x=>x.name===childName)[0].themes || "default";
        setCookie("themes", selectedChildThemes);
        setSelectedChild(childName);
        setShowDropdown(false);
    };

    const fetchRandomAyat = async () => {
        setLoadingAyat(true);
        try {
            const response = await fetch('/api/ayat/random');
            const data = await response.json();
            if (data.success) {
                setSelectedAyat(data.data);
            }
        } catch (error) {
            console.error('Error fetching random ayat:', error);
        } finally {
            setLoadingAyat(false);
        }
    };

    const cards = [
        {
            title: 'Random Ayat',
            description: loadingAyat ? 'Loading...' : 'Get a random ayat from the Quran',
            icon: SparklesIcon,
            onClick: fetchRandomAyat,
            accentColor: getRandomAccentColor(),
            loading: loadingAyat
        },
        {
            title: 'Read Quran',
            description: 'Access and read the Holy Quran with translations',
            icon: BookOpenIcon,
            path: '/Read',
            accentColor: 'bg-green-500'
        },
        {
            title: 'Speak',
            description: 'Practice pronunciation and recitation',
            icon: MicrophoneIcon,
            path: '/Speak',
            accentColor: 'bg-purple-500'
        },
        {
            title: 'Dashboard',
            description: 'Panel to check your children\'s progress',
            icon: Cog6ToothIcon,
            path: '/Manage',
            accentColor: 'bg-blue-500'
        },
        {
            title: 'Shop',
            description: 'Buy new themes to get a fresh look',
            icon: ShoppingBagIcon,
            path: '/Shop',
            accentColor: 'bg-pink-500'
        },
        {
            title: 'Play a Game',
            description: 'Play a game, solve the puzzle and learn',
            icon: GamepadIcon,
            path: '/Game',
            accentColor: 'bg-indigo-500'
        },
        {
            title: 'Chat',
            description: 'Chat with AI assistant for Quran guidance',
            icon: ChatBubbleLeftRightIcon,
            path: '/Chat',
            accentColor: 'bg-orange-500'
        },
        {
            title: 'Timetable',
            description: 'Create and follow a timetable',
            icon: CalendarIcon,
            path: '/timetable',
            accentColor: 'bg-red-500'
        },
        {
            title: 'Qaida',
            description: 'Learn to read the holy Quran',
            icon: BookOpenIcon,
            path: '/Qaida',
            accentColor: 'bg-gray-500'
        }
    ];

    if(isLoading)return (<LoadingSpinner/>)
    return (
        <div>
            { <div className="min-h-screen bg-background">
                <div className="absolute top-4 left-4">
                                    <UpgradeButton onClick={()=>{router.push("Payment");}}/>
                                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="absolute top-4 right-4 flex items-center gap-4">
                        {user && Object.keys(childAccounts).length > 0 && (
                            <div className="relative">
                                <button
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    className="flex items-center gap-2 px-4 py-2 bg-background border border-primary rounded-lg text-text hover:bg-primary/10 transition-colors"
                                >
                                    <span>
                                        {selectedChild ? `Selected: ${selectedChild}` : 'Select Child'}
                                    </span>
                                    <ChevronDownIcon className="w-4 h-4" />
                                </button>
                                {showDropdown && (
                                    <div className="absolute right-0 mt-2 w-48 bg-background border border-primary rounded-lg shadow-lg z-50">
                                        {Object.entries(childAccounts).map(([id, child]) => (
                                            <button
                                                key={id}
                                                onClick={() => handleChildSelect(child.name)}
                                                className={`w-full text-left px-4 py-2 text-text hover:bg-primary/10 transition-colors ${
                                                    selectedChild === child.name ? 'bg-primary/20' : ''
                                                }`}
                                            >
                                                {child.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        <ThemeToggle />
                    </div>

                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-text mb-4">
                        Welcome to Mini Mumin
                    </h1>
                    <p className="text-lg text-text">
                        Your comprehensive Quran learning platform
                    </p>
                </div>

                    {
                        loadingAyat && <LoadingSpinner/>
                    }

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {cards.map((card) => (
                            <div
                                key={card.title}
                                onClick={card.onClick || (() => router.push(card.path))}
                                className="group relative bg-background rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer border border-primary"
                            >
                                <div className={`absolute top-0 left-0 w-full h-2 ${card.accentColor}`} />
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <card.icon className="w-8 h-8 text-text" />
                                        {!card.onClick && <ArrowRightIcon className="w-5 h-5 text-text group-hover:translate-x-1 transition-transform" />}
                                    </div>
                                    <h2 className="text-xl font-semibold text-text mb-2">
                                        {card.title}
                                    </h2>
                                    <p className="text-text">
                                        {card.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                  
                    {selectedAyat && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                            <div className="bg-background rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-text">Quran Ayat</h3>
                                    <button
                                        onClick={() => setSelectedAyat(null)}
                                        className="text-text/60 hover:text-text"
                                    >
                                        ✕
                                    </button>
                                </div>
                                
                                <div className="space-y-6">
                                   
                                    <div className="text-right">
                                        <p className="text-3xl font-arabic mb-2 text-text">{selectedAyat.Arabic}</p>
                                        <p className="text-sm text-text/60">
                                            {selectedAyat.parsedSurah}, Ayat {selectedAyat.parsedAyat}
                                        </p>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-semibold text-text/60 mb-1">English Translation</h4>
                                        <p className="text-lg text-text">{selectedAyat.English}</p>
                                    </div>

                                   
                                    <div>
                                        <h4 className="text-sm font-semibold text-text/60 mb-1">اردو ترجمہ</h4>
                                        <p className="text-lg text-right text-text">{selectedAyat.Urdu}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {user && (
                        <div className="mt-8 text-center">
                            <div className="flex items-center justify-center gap-4">
                                <p className="text-sm text-text">
                                    Signed in as {user.email}
                                </p>
                                <button
                                    onClick={() => {
                                        logout();
                                        router.push('/Login');
                                    }}
                                    className={tailwindClasses.button}
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>}
        </div>
    );
} 