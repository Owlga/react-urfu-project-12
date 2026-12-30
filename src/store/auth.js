import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
    persist(
        (set) => ({
            token: null,
            username: null,
            login: (token, username) => {
                localStorage.setItem('token', token);
                set({ token, username });
            },
            logout: () => {
                localStorage.removeItem('token');
                set({ token: null, username: null });
            },
        }),
        { name: 'auth' },
    ),
);

export default useAuthStore;