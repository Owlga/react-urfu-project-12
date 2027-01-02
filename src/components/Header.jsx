import { Anchor, Button, Group, Container } from '@mantine/core';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/auth.js';
import useUiStore from "../store/ui.js";
import {useQueryClient} from "@tanstack/react-query";

function Header() {
    const { t } = useTranslation();
    const token = useAuthStore((s) => s.token);
    const logout = useAuthStore((s) => s.logout);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const handleLogout = () => {
        logout();
        useUiStore.setState({ currentChannelId: null, modal: null });
        queryClient.removeQueries();
        navigate('/login');
    };

    return (
        <Container size="xl" py="sm">
            <Group justify="space-between">
                <Anchor component={Link} to="/" fw={700} size="lg">
                    {t('header.brand')}
                </Anchor>
                {token && (
                    <Button variant="subtle" onClick={handleLogout}>
                        {t('header.logout')}
                    </Button>
                )}
            </Group>
        </Container>
    );
}

export default Header;