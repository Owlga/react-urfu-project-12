import {Link, useNavigate} from 'react-router-dom';
import {useState} from 'react';
import {useForm} from '@mantine/form';
import {useTranslation} from 'react-i18next';
import {Alert, Anchor, Button, Container, PasswordInput, Stack, Text, TextInput, Title} from '@mantine/core';
import useAuthStore from '../store/auth.js';
import {notifyError} from "../notifications.js";

const SignupPage = () => {
    const {t} = useTranslation();
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const form = useForm({
        initialValues: {username: '', password: '', confirmPassword: ''},
        validate: {
            username: (value) => {
                const len = value.trim().length;
                if (len === 0) return t('signup.validation.required');
                return len < 3 || len > 20 ? t('signup.validation.usernameLength') : null;
            },
            password: (value) => {
                if (!value) return t('signup.validation.required');
                return value.length < 6 ? t('signup.validation.passwordLength') : null;
            },
            confirmPassword: (value, values) => {
                if (!value) return t('signup.validation.required');
                return value !== values.password ? t('signup.validation.passwordsMustMatch') : null;
            },
        },
    });

    const handleSubmit = async ({username, password}) => {
        setError(null);
        setLoading(true);
        try {
            const response = await fetch('/api/v1/signup', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username: username.trim(), password}),
            });

            if (response.status === 409) {
                setError('signup.errorExists');
                return;
            }
            if (!response.ok) {
                setError('signup.errorServer');
                return;
            }

            const data = await response.json();
            login(data.token, data.username);
            navigate('/');
        } catch {
            notifyError(t('errors.network'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container size="xs" mt="xl">
            <Title order={1} mb="md">{t('signup.title')}</Title>
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack>
                    {error && <Alert color="red">{t(error)}</Alert>}
                    <TextInput
                        label={t('signup.username')}
                        autoComplete="username"
                        withAsterisk
                        disabled={loading}
                        key={form.key('username')}
                        {...form.getInputProps('username')}
                    />
                    <PasswordInput
                        label={t('signup.password')}
                        autoComplete="new-password"
                        withAsterisk
                        disabled={loading}
                        key={form.key('password')}
                        {...form.getInputProps('password')}
                    />
                    <PasswordInput
                        label={t('signup.confirmPassword')}
                        autoComplete="new-password"
                        withAsterisk
                        disabled={loading}
                        key={form.key('confirmPassword')}
                        {...form.getInputProps('confirmPassword')}
                    />
                    <Button type="submit" loading={loading}>{t('signup.submit')}</Button>
                </Stack>
            </form>
            <Text mt="md">
                {t('signup.haveAccount')} <Anchor component={Link} to="/login">{t('signup.toLogin')}</Anchor>
            </Text>
        </Container>
    );
};

export default SignupPage;