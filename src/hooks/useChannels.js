import { useQuery } from '@tanstack/react-query';
import { getChannels } from '../api.js';
import useAuthStore from '../store/auth.js';

const useChannels = () => {
    const token = useAuthStore((s) => s.token);

    return useQuery({
        queryKey: ['channels', token],
        queryFn: () => getChannels(token),
        retry: false,
    });
};

export default useChannels;