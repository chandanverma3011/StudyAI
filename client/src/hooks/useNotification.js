export const useNotification = () => {
    // Request permission on mount (or first use)
    const requestPermission = async () => {
        if (!("Notification" in window)) {
            console.log("This browser does not support desktop notification");
            return false;
        }
        if (Notification.permission === "granted") {
            return true;
        }
        if (Notification.permission !== "denied") {
            const permission = await Notification.requestPermission();
            return permission === "granted";
        }
        return false;
    };

    const sendNotification = async (title, options = {}) => {
        const hasPermission = await requestPermission();
        if (hasPermission) {
            new Notification(title, {
                icon: '/vite.svg', // Fallback icon
                ...options
            });
        } else {
            // Fallback for when permissions are denied or not supported
            console.log('Notification:', title);
        }
    };

    return sendNotification;
};
