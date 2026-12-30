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
