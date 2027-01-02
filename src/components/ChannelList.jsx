import { ActionIcon, Box, Group, Menu, NavLink, Stack, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import useUiStore from '../store/ui.js';

const ChannelList = ({ channels, currentId }) => {
    const { t } = useTranslation();
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId);
    const openModal = useUiStore((state) => state.openModal);

    return (
        <Stack w={220} p="md" gap="xs" mih={0} style={{ flexShrink: 0 }}>
            <Group justify="space-between">
                <Title order={4}>{t('channels.title')}</Title>
                <ActionIcon aria-label={t('channels.add')} onClick={() => openModal('add')}>+</ActionIcon>
            </Group>
            <Box flex={1} mih={0} style={{ overflowY: 'auto' }}>
                {channels.map((channel) => (
                    <Group key={channel.id} wrap="nowrap" gap={4}>
                        <NavLink
                            component="button"
                            flex={1}
                            miw={0}
                            noWrap
                            label={`# ${channel.name}`}
                            active={channel.id === currentId}
                            onClick={() => setCurrentChannelId(channel.id)}
                        />
                        {channel.removable && (
                            <Menu withinPortal position="bottom-end">
                                <Menu.Target>
                                    <ActionIcon variant="subtle" aria-label={t('channels.manage')}>⋮</ActionIcon>
                                </Menu.Target>
                                <Menu.Dropdown>
                                    <Menu.Item onClick={() => openModal('rename', channel)}>{t('channels.rename')}</Menu.Item>
                                    <Menu.Item color="red" onClick={() => openModal('remove', channel)}>{t('channels.remove')}</Menu.Item>
                                </Menu.Dropdown>
                            </Menu>
                        )}
                    </Group>
                ))}
            </Box>
        </Stack>
    );
};

export default ChannelList;