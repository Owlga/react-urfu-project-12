import useAuthStore from "../store/auth.js";
import useUiStore from "../store/ui.js";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {hasLength, useForm} from "@mantine/form";
import {Button, Group, Modal, Text, TextInput} from "@mantine/core";
import {useTranslation} from "react-i18next";
import {createChannel, removeChannel, renameChannel} from "../api.js";
import {addItem, removeFromCache, renameInCache} from "../cache.js";
import { notifySuccess } from '../notifications.js'
import clean from '../profanity.js'

const useChannelMutation = (mutationFn, onSuccess) => {
    const logout = useAuthStore((state) => state.logout);
    const closeModal = useUiStore((state) => state.closeModal);

    return useMutation({
        mutationFn,
        networkMode: 'always',
        onSuccess: (data) => {
            onSuccess(data);
            closeModal();
        },
        onError: (error) => {
            if (error.status !== 401) return;
            closeModal();
            logout();
        },
    });
};

const NameModal = ({title, initialName, channels, mutation, excludeId = null}) => {
    const {t} = useTranslation();
    const closeModal = useUiStore((state) => state.closeModal);

    const checkLength = hasLength(
        {min: 3, max: 20},
        t('channels.validation.length'),
    );

    const form = useForm({
        initialValues: {name: initialName},
        validate: {
            name: (value) => {
                const trimmed = value.trim();
                const lengthError = checkLength(trimmed);
                if (lengthError) return lengthError;

                const cleaned = clean(trimmed);
                const duplicate = channels.some(
                    (c) => c.name.toLowerCase() === cleaned.toLowerCase() && c.id !== excludeId,
                );
                return duplicate ? t('channels.validation.duplicate') : null;
            },
        },
    });

    return (
        <Modal opened onClose={closeModal} title={title}>
            <form onSubmit={form.onSubmit(({ name }) => !mutation.isPending && mutation.mutate(clean(name.trim())))}>
                <TextInput
                    data-autofocus
                    aria-label={t('channels.name')}
                    onFocus={(event) => event.target.select()}
                    {...form.getInputProps('name')}
                />
                {mutation.isError && (
                    <Text c="red" size="sm">{t('channels.saveError')}</Text>
                )}
                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={closeModal} disabled={mutation.isPending}>
                        {t('channels.cancel')}
                    </Button>
                    <Button type="submit" loading={mutation.isPending}>
                        {t('channels.submit')}
                    </Button>
                </Group>
            </form>
        </Modal>
    );
};

const AddModal = ({channels}) => {
    const {t} = useTranslation();
    const token = useAuthStore((state) => state.token);
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);
    const queryClient = useQueryClient();
    const mutation = useChannelMutation(
        (name) => createChannel(token, name),
        (channel) => {
            queryClient.setQueryData(['channels', token], (old) => addItem(old, channel));
            setCurrentChannelId(channel.id);
            notifySuccess(t('toasts.channelAdded'))
        },
    );

    return (
        <NameModal
            title={t('channels.addTitle')}
            initialName=""
            channels={channels}
            mutation={mutation}
        />
    );
};

const RenameModal = ({channels, channel}) => {
    const {t} = useTranslation();
    const token = useAuthStore((state) => state.token);
    const queryClient = useQueryClient();
    const mutation = useChannelMutation(
        (name) => renameChannel(token, channel.id, name),
        (updated) => {
            renameInCache(queryClient, token, updated);
            notifySuccess(t('toasts.channelRenamed'))
        },
    );

    return (
        <NameModal
            title={t('channels.renameTitle')}
            initialName={channel.name}
            channels={channels}
            mutation={mutation}
            excludeId={channel.id}
        />
    );
};

const RemoveModal = ({channel}) => {
    const {t} = useTranslation();
    const token = useAuthStore((state) => state.token);
    const closeModal = useUiStore((state) => state.closeModal);
    const queryClient = useQueryClient();
    const mutation = useChannelMutation(
        () => removeChannel(token, channel.id),
        () => {
            removeFromCache(queryClient, token, channel.id);
            notifySuccess(t('toasts.channelRemoved'))
        },
    );

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!mutation.isPending) mutation.mutate();
    };

    return (
        <Modal opened onClose={closeModal} title={t('channels.removeTitle')}>
            <form onSubmit={handleSubmit}>
                <Text>{t('channels.removeConfirm', {name: channel.name})}</Text>
                {mutation.isError && (
                    <Text c="red" size="sm">{t('channels.removeError')}</Text>
                )}
                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={closeModal} disabled={mutation.isPending}>
                        {t('channels.cancel')}
                    </Button>
                    <Button data-autofocus type="submit" color="red" loading={mutation.isPending}>
                        {t('channels.remove')}
                    </Button>
                </Group>
            </form>
        </Modal>
    );
};

const modals = {add: AddModal, rename: RenameModal, remove: RemoveModal};

const ChannelModals = ({channels}) => {
    const modal = useUiStore((state) => state.modal);
    if (!modal) return null;

    const Component = modals[modal.type];
    if (!Component) return null;

    return <Component channels={channels} channel={modal.channel}/>;
};

export default ChannelModals;