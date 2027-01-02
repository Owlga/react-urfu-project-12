import { useEffect, useRef } from 'react'
import { Navigate } from 'react-router-dom'
import { Alert, Box, Flex, Loader, Stack, Text, Title } from '@mantine/core'
import ChannelList from '../components/ChannelList.jsx'
import ChannelModals from '../components/ChannelModals.jsx'
import MessageForm from '../components/MessageForm.jsx'
import useChatSocket from '../hooks/useChatSocket.js'
import useAuthStore from '../store/auth.js'
import useUiStore from '../store/ui.js'
import useChannels from "../hooks/useChannels.js";
import useMessages from "../hooks/useMessages.js";
import {useTranslation} from "react-i18next";
import {notifyError} from "../notifications.js";

const MessageList = ({ messages }) => {
    const bottomRef = useRef(null)

    useEffect(() => {
        bottomRef.current.scrollIntoView()
    }, [messages.length])

    return (
        <Box flex={1} mih={0} style={{ overflowY: 'auto', overflowWrap: 'anywhere' }}>
            {messages.map(({ id, username, body }) => (
                <Text key={id}><b>{username}</b>: {body}</Text>
            ))}
            <div ref={bottomRef} />
        </Box>
    )
}

const Chat = ({token, socket}) => {
    const { t } = useTranslation();
    const connected = useChatSocket(socket, token)
    const logout = useAuthStore((state) => state.logout);
    const currentChannelId = useUiStore((state) => state.currentChannelId);

    const channelsQuery = useChannels();
    const messagesQuery = useMessages();

    const error = channelsQuery.error ?? messagesQuery.error;

    useEffect(() => {
        if (!error) return
        if (error.status === 401) {
            logout()
            return
        }
        notifyError(t(error.status ? 'errors.loadFailed' : 'errors.network'), { id: 'load' })
    }, [error, logout, t])

    const channels = channelsQuery.data;
    const allMessages = messagesQuery.data;

    if (error && (!channels || !allMessages)) return <Alert color="red">{t('errors.loadFailed')}</Alert>
    if (!channels || !allMessages) return <Loader m="xl" />

    const current = channels.find(({ id }) => id === currentChannelId) ?? channels[0];
    const messages = allMessages.filter(({ channelId }) => channelId === current.id);

    return (
        <Flex h="100%">
            <ChannelList channels={channels} currentId={current.id} />
            <Stack flex={1} p="md" miw={0} mih={0}>
                <Title order={4}># {current.name}</Title>
                <MessageList key={`list-${current.id}`} messages={messages} />
                {!connected && <Alert color="yellow">{t('connection.lost')}</Alert>}
                <MessageForm key={`form-${current.id}`} channelId={current.id} />
            </Stack>
            <ChannelModals channels={channels} />
        </Flex>
    )
}

const HomePage = ({ socket }) => {
    const token = useAuthStore((state) => state.token)

    return token ? <Chat token={token} socket={socket} /> : <Navigate to="/login" replace />
}

export default HomePage;