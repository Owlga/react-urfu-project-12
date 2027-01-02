import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from '@mantine/form';
import { Anchor, Button, PasswordInput, TextInput, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/auth.js';
import {notifyError} from "../notifications.js";

function LoginPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false)

    const form = useForm({
        initialValues: {username: '', password: ''},
        validate: {
            username: (v) => (!v.trim() ? t('login.validation.required') : null),
            password: (v) => (!v ? t('login.validation.required') : null),
        },
    });

    const handleSubmit = async (values) => {
        setError(null)
        setLoading(true)
        try {
            const response = await fetch('/api/v1/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            })

            if (response.status === 401) {
                setError('errors.auth');
                return
            }
            if (!response.ok) {
                setError('errors.server');
                return
            }

            const data = await response.json();
            login(data.token, data.username);
            navigate('/');
        }
        catch {
            notifyError(t('errors.network'), { id: 'network' })
        }
        finally {
            setLoading(false)
        }
    }



    return (
        <>
            {error && (
                <Text c="red" mb="sm">{t(error)}</Text>
            )}
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <TextInput
                    label={t('login.username')}
                    key={form.key('username')}
                    {...form.getInputProps('username')}
                    disabled={loading}
                />
                <PasswordInput
                    label={t('login.password')}
                    key={form.key('password')}
                    {...form.getInputProps('password')}
                    disabled={loading}
                />
                <Button type="submit" mt="md">{t('login.submit')}</Button>
            </form>
            <Text mt="md">
                {t('login.noAccount')} <Anchor component={Link} to="/signup">{t('login.toSignup')}</Anchor>
            </Text>
        </>
    );
}

export default LoginPage;