import {useForm} from '@mantine/form';
import {Button, PasswordInput, TextInput} from "@mantine/core";

function LoginPage() {

    const form = useForm({
        initialValues: { username: '', password: '' },
    });
    return (
        <form onSubmit={form.onSubmit((values) => console.log(values))}>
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
            <Button type="submit" mt="md">Отправить</Button>
        </form>
    );
}

export default LoginPage;