export const apiUrl=import.meta.env.VITE_API_URL;

function readTokenFromStorage() {
    try {
        const userInfo = localStorage.getItem('userInfoLms');
        return userInfo ? JSON.parse(userInfo).token : null;
    } catch {
        return null;
    }
}

export let token = readTokenFromStorage();

export function setToken(value) {
    token = value;
}

// Password must be min 6 chars with at least 1 number and 1 special character
export const passwordRules = {
    required: 'Password is required',
    minLength: { value: 6, message: 'Password must be at least 6 characters' },
    validate: {
        hasNumber: v => /[0-9]/.test(v) || 'Password must contain at least 1 number',
        hasSpecial: v => /[^A-Za-z0-9]/.test(v) || 'Password must contain at least 1 special character',
    },
};

export function convertMinutesToHours(minutes) {
    let hours = Math.floor(minutes / 60);
    let remainingMinutes = minutes % 60;

    if (hours > 0) {
        let hString = hours === 1 ? "hr" : "hrs";
        let mString = remainingMinutes === 1 ? "min" : "mins";

        if (remainingMinutes > 0) {
            return `${hours} ${hString} ${remainingMinutes} ${mString}`;
        } else {
            return `${hours} ${hString}`;
        }
    } else {
        if (remainingMinutes > 0) {
            let mString = remainingMinutes === 1 ? "min" : "mins";
            return `${remainingMinutes} ${mString}`;
        }
    }

    return "0 min";
}