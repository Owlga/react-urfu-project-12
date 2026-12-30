import { useQuery } from '@tanstack/react-query';
import { getMessages } from '../api.js';
import useAuthStore from '../store/auth.js';

const useMessages = () => {
    const token = useAuthStore((s) => s.token);

    return useQuery({
        queryKey: ['messages'],
        queryFn: () => getMessages(token)
    });
};

export default useMessages;