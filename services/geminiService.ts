
export const getKarmaStory = async (effectDescription: string): Promise<string> => {
    try {
        const response = await fetch('/.netlify/functions/getKarmaStory', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ effectDescription }),
        });

        if (!response.ok) {
            console.error('Failed to get story from Netlify function.');
            const errorData = await response.json();
            return errorData.story || 'A mysterious force swirls, but its story remains untold.';
        }
        
        const data = await response.json();
        return data.story;

    } catch (error) {
        console.error("Error calling Netlify function:", error);
        // Fallback message in case of network error
        return `A cosmic anomaly related to "${effectDescription}" occurs!`;
    }
};
