const request = async (method, path, { token, body } = {}) => {
    const response = await fetch(`/api/v1${path}`, {
        method,
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
};

export {request};

export const getChannels = (token) => request('GET', '/channels', { token });
export const getMessages = (token) => request('GET', '/messages', { token });

export const sendMessage = async (token, message) => {
    const response = await fetch('/api/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) {
        const error = new Error(`Request failed: ${response.status}`)
        error.status = response.status
        throw error
    }

    return response.json()
}

export const addMessage = (messages, message) => (
    messages.some(({ id }) => id === message.id) ? messages : [...messages, message]
)