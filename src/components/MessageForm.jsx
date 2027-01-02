import {useEffect, useRef, useState} from 'react';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {Button, Group, Stack, Text, TextInput} from '@mantine/core';
import {useTranslation} from 'react-i18next';
import {sendMessage} from '../api.js';
import {addItem} from '../cache.js';
import useAuthStore from '../store/auth.js';
import clean from '../profanity.js'

const MessageForm = ({channelId}) => {
    const {t} = useTranslation();
    const [body, setBody] = useState('');
    const inputRef = useRef(null);
    const {token, username, logout} = useAuthStore();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (message) => sendMessage(token, message),
        networkMode: 'always',
        onSuccess: (message) => {
            queryClient.setQueryData(['messages', token], (old) => addItem(old, message));
            setBody('');
        },
        onError: (error) => {
            if (error.status === 401) logout();
        },
    });

    useEffect(() => {
        inputRef.current?.focus();
    }, [mutation.isPending]);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!body.trim() || mutation.isPending) return;
        mutation.mutate({ body: clean(body.trim()), channelId, username })
    };

    return (
        <form onSubmit={handleSubmit}>
            <Stack gap="xs">
                {mutation.isError && (
                    <Text c="red" size="sm">{t('messages.sendError')}</Text>
                )}
                <Group wrap="nowrap">
                    <TextInput
                        ref={inputRef}
                        flex={1}
                        aria-label={t('messages.aria')}
                        placeholder={t('messages.placeholder')}
                        value={body}
                        readOnly={mutation.isPending}
                        onChange={(event) => setBody(event.currentTarget.value)}
                    />
                    <Button type="submit" loading={mutation.isPending} disabled={!body.trim()}>
                        {t('messages.send')}
                    </Button>
                </Group>
            </Stack>
        </form>
    );
};

export default MessageForm;