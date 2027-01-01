import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useForm} from '@mantine/form';
import {Anchor, Button, PasswordInput, TextInput, Text} from '@mantine/core';
import useAuthStore from "../store/auth.js";

function LoginPage() {
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);
    const [error, setError] = useState(null);

    const form = useForm({
        initialValues: {username: '', password: ''},
    });

    const handleSubmit = async (values) => {
        setError(null);

        const response = await fetch('/api/v1/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(values),
        });

        if (!response.ok) {
            setError('Неверное имя пользователя или пароль');
            return;
        }

        const data = await response.json();
        login(data.token, data.username);

        navigate('/');
    };

    return (
        <>
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <TextInput
                    label="Имя пользователя"
                    key={form.key('username')}
                    {...form.getInputProps('username')}
                />
                <PasswordInput
                    label="Пароль"
                    key={form.key('password')}
                    {...form.getInputProps('password')}
                />
                <Button type="submit" mt="md">Войти</Button>
            </form>
            <Text mt="md">
                Нет аккаунта? <Anchor component={Link} to="/signup">Регистрация</Anchor>
            </Text>
        </>
    );
}

export default LoginPage;