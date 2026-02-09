/**
 * Utility to play a notification sound
 * @param soundPath Path to the sound file relative to the public directory
 */
export const playNotificationSound = (soundPath: string = "/assets/reminder-mp3.wav") => {
    try {
        const audio = new Audio(soundPath);
        
        // Play the sound and handle potential autoplay restrictions
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.warn("Autoplay prevented or audio playback failed:", error);
            });
        }
    } catch (error) {
        console.error("Error playing notification sound:", error);
    }
};
