import useAuthStore from "../store/auth.js";
import useUiStore from "../store/ui.js";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {hasLength, useForm} from "@mantine/form";
import {Button, Group, Modal, TextInput, Text} from "@mantine/core";
import {createChannel, removeChannel, renameChannel} from "../api.js";
import {addItem, removeFromCache, renameInCache} from "../cache.js";

const useChannelMutation = (mutationFn, onSuccess) => {
    const logout = useAuthStore((state) => state.logout)
    const closeModal = useUiStore((state) => state.closeModal)

    return useMutation({
        mutationFn,
        networkMode: 'always',
        onSuccess: (data) => {
            onSuccess(data)
            closeModal()
        },
        onError: (error) => {
            if (error.status !== 401) return
            closeModal()
            logout()
        },
    })
}

const checkLength = hasLength({ min: 3, max: 20 }, 'Длина должна быть 3 до 20 символов')

const NameModal = ({ title, initialName, channels, mutation, excludeId = null }) => {
    const closeModal = useUiStore((state) => state.closeModal)
    const form = useForm({
        initialValues: { name: initialName },
        validate: {
            name: (value) => {
                const trimmed = value.trim()
                const lengthError = checkLength(trimmed)
                if (lengthError) return lengthError

                const duplicate = channels.some(
                    (c) => c.name.toLowerCase() === trimmed.toLowerCase() && c.id !== excludeId,
                )
                return duplicate ? 'Такой канал уже есть' : null
            },
        },
    })

    return (
        <Modal opened onClose={closeModal} title={title}>
            <form onSubmit={form.onSubmit(({ name }) => !mutation.isPending && mutation.mutate(name.trim()))}>
                <TextInput
                    data-autofocus
                    aria-label="Имя канала"
                    onFocus={(event) => event.target.select()}
                    {...form.getInputProps('name')}
                />
                {mutation.isError && <Text c="red" size="sm">Не удалось сохранить. Попробуйте ещё раз.</Text>}
                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={closeModal} disabled={mutation.isPending}>
                        Отменить
                    </Button>
                    <Button type="submit" loading={mutation.isPending}>Отправить</Button>
                </Group>
            </form>
        </Modal>
    )
}

const AddModal = ({ channels }) => {
    const token = useAuthStore((state) => state.token)
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId)
    const queryClient = useQueryClient()
    const mutation = useChannelMutation(
        (name) => createChannel(token, name),
        (channel) => {
            queryClient.setQueryData(['channels', token], (old) => addItem(old, channel))
            setCurrentChannelId(channel.id)
        },
    )

    return <NameModal title="Добавить канал" initialName="" channels={channels} mutation={mutation} />
}

const RenameModal = ({ channels, channel }) => {
    const token = useAuthStore((state) => state.token)
    const queryClient = useQueryClient()
    const mutation = useChannelMutation(
        (name) => renameChannel(token, channel.id, name),
        (updated) => renameInCache(queryClient, token, updated),
    )

    return (
        <NameModal
            title="Переименовать канал"
            initialName={channel.name}
            channels={channels}
            mutation={mutation}
            excludeId={channel.id}
        />
    )
}

const RemoveModal = ({ channel }) => {
    const token = useAuthStore((state) => state.token)
    const closeModal = useUiStore((state) => state.closeModal)
    const queryClient = useQueryClient()
    const mutation = useChannelMutation(
        () => removeChannel(token, channel.id),
        () => removeFromCache(queryClient, token, channel.id),
    )

    const handleSubmit = (event) => {
        event.preventDefault()
        if (!mutation.isPending) mutation.mutate()
    }

    return (
        <Modal opened onClose={closeModal} title="Удалить канал">
            <form onSubmit={handleSubmit}>
                <Text>Удалить канал # {channel.name} вместе с сообщениями?</Text>
                {mutation.isError && <Text c="red" size="sm">Не удалось удалить. Попробуйте ещё раз.</Text>}
                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={closeModal} disabled={mutation.isPending}>Отменить</Button>
                    <Button data-autofocus type="submit" color="red" loading={mutation.isPending}>Удалить</Button>
                </Group>
            </form>
        </Modal>
    )
}

const modals = { add: AddModal, rename: RenameModal, remove: RemoveModal }

const ChannelModals = ({ channels }) => {
    const modal = useUiStore((state) => state.modal)
    if (!modal) return null

    const Component = modals[modal.type]
    return <Component channels={channels} channel={modal.channel} />
}

export default ChannelModals;