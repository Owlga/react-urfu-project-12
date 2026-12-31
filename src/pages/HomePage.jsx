import {useEffect} from 'react';
import {Navigate} from 'react-router-dom';
import {Alert, Flex, Loader, NavLink, ScrollArea, Stack, Text, Title,} from '@mantine/core';
import useAuthStore from '../store/auth.js';
import useUiStore from '../store/ui.js';
import useChannels from '../hooks/useChannels.js';
import useMessages from '../hooks/useMessages.js';
import MessageForm from "../components/MessageForm.jsx";
import useChatSocket from "../hooks/useChatSocket.js";

const Chat = ({token, socket}) => {
    const connected = useChatSocket(socket, token)
    const logout = useAuthStore((state) => state.logout);
    const currentChannelId = useUiStore((state) => state.currentChannelId);
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);

    const channelsQuery = useChannels();
    const messagesQuery = useMessages();

    const error = channelsQuery.error ?? messagesQuery.error;

    useEffect(() => {
        if (error?.status === 401) logout();
    }, [error, logout]);

    if (error && (!channelsQuery.data || !messagesQuery.data)) return <Alert color="red">Не удалось загрузить данные</Alert>
    if (channelsQuery.isPending || messagesQuery.isPending) return <Loader m="xl"/>;

    const channels = channelsQuery.data ?? [];
    const messages = messagesQuery.data ?? [];

    const currentChannel =
        channels.find(({id}) => id === currentChannelId) ?? channels[0];

    const channelMessages = messages.filter(
        ({channelId}) => channelId === currentChannel?.id,
    );

    return (
        <Flex h="100dvh">
            <Stack w={220} p="md" gap="xs">
                <Title order={4}>Каналы</Title>
                <ScrollArea>
                    {channels.map(({id, name}) => (
                        <NavLink
                            key={id}
                            component="button"
                            label={`# ${name}`}
                            active={id === currentChannel?.id}
                            onClick={() => setCurrentChannelId(id)}
                        />
                    ))}
                </ScrollArea>
            </Stack>

            <Stack flex={1} p="md" miw={0}>
                <Title order={4}># {currentChannel?.name}</Title>
                <ScrollArea flex={1}>
                    {channelMessages.map(({id, username, body}) => (
                        <Text key={id}><b>{username}</b>: {body}</Text>
                    ))}
                </ScrollArea>
                {!connected && <Alert color="yellow">Нет соединения. Переподключаемся...</Alert>}
                <MessageForm channelId={currentChannel?.id} />

            </Stack>
        </Flex>
    );
};

const HomePage = ({socket}) => {
    const token = useAuthStore((state) => state.token);

    return token ? <Chat token={token} socket={socket}/> : <Navigate to="/login" replace/>;
};

export default HomePage;