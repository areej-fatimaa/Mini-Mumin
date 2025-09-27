import { getCookie } from './cookies/cookieAbstractions';

/**
 * Gives points for reading words in a verse
 * @param verseText The text of the verse
 * @returns Promise<boolean> indicating success
 */
export async function rewardVerseReading(verseText: string): Promise<boolean> {
    try {
        const childName = getCookie('child');
        const token = getCookie('token');
        
        if (!childName) {
            throw new Error('No child selected');
        }

        if (!token) {
            throw new Error('Not authenticated');
        }

        // Count words in the verse (splitting by spaces and filtering out empty strings)
        const wordCount = verseText.split(/\s+/).filter(word => word.length > 0).length;
        
        // Give 1 point per word
        const response = await fetch('/api/rewards', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                childName,
                points: 1000,
                token
            })
        });

        const data = await response.json();
        return data.success;
    } catch (error) {
        console.error('Error rewarding verse reading:', error);
        return false;
    }
}

/**
 * Gives points for reading words in a verse
 * @param verseText The text of the verse
 * @returns Promise<boolean> indicating success
 */
export async function BuyTheme(theme: string, points:number): Promise<boolean> {
    try {
        const childName = getCookie('child');
        const token = getCookie('token');
        
        if (!childName) {
            throw new Error('No child selected');
        }

        if (!token) {
            throw new Error('Not authenticated');
        }

        // Give 1 point per word
        const response = await fetch('/api/give-theme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                childName,
                theme: theme,
                token,
                points:points
            })
        });

        const data = await response.json();
        return data.success;
    } catch (error) {
        console.error('Error buying theme:', error);
        return false;
    }
}

/**
 * Rewards completing Surah Al-Fatiha
 * @param surahNumber The number of the completed surah
 * @returns Promise<boolean> indicating success
 */
export async function rewardSurahCompletion(surahNumber: number): Promise<boolean> {
    try {
        const childName = getCookie('child');
        const token = getCookie('token');
        
        if (!childName) {
            throw new Error('No child selected');
        }

        if (!token) {
            throw new Error('Not authenticated');
        }

        // Check if it's Surah Al-Fatiha (surah number 1)
        if (surahNumber === 1) {
            // First, check if the child already has the badge
            const checkResponse = await fetch('/api/rewards', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    childName,
                    token,
                    checkBadge: 1  // Special flag to check badge status
                })
            });

            const checkData = await checkResponse.json();
            
            // If the child already has the badge, return true without awarding it again
            if (checkData.hasBadge) {
                return true;
            }

            // Give badge with ID 1 for completing Surah Al-Fatiha
            const response = await fetch('/api/rewards', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    childName,
                    badgeId: 1,
                    token
                })
            });

            const data = await response.json();
            return data.success;
        }

        return false;
    } catch (error) {
        console.error('Error rewarding surah completion:', error);
        return false;
    }
}

/**
 * Gets the details of all badges earned by a child
 * @returns Promise<Array<{badgeId: string, Name: string, ImageURL: string, Description: string}>>
 */
export async function getChildBadges(): Promise<Array<{badgeId: string, Name: string, ImageURL: string, Description: string}>> {
    try {
        const childName = getCookie('child');
        const token = getCookie('token');
        
        if (!childName) {
            throw new Error('No child selected');
        }

        if (!token) {
            throw new Error('Not authenticated');
        }

        const response = await fetch('/api/badges/child', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                childName,
                token
            })
        });

        const data = await response.json();
        if (data.success) {
            return data.data;
        }
        return [];
    } catch (error) {
        console.error('Error fetching child badges:', error);
        return [];
    }
} 

/**
 * Updates the child's reading details, consecutive days, and last read date.
 * @param inputString The new reading string to append.
 * @returns Promise<boolean> indicating success.
 */
export async function updateReadingDetails(inputString: string): Promise<boolean> {
    try {
        const childName = getCookie('child');
        const token = getCookie('token');

        if (!childName) {
            throw new Error('No child selected');
        }

        if (!token) {
            throw new Error('Not authenticated');
        }

        // Append the current time to the input string
        const currentTime = new Date().toISOString();
        const newReading = `${inputString} - ${currentTime}`;

        // Send the update request to the backend
        const response = await fetch('/api/reading-details', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                childName,
                token,
                newReading,
            }),
        });

        const data = await response.json();
        return data.success;
    } catch (error) {
        console.error('Error updating reading details:', error);
        return false;
    }
}