// src/init.jsx
import App from "./App.jsx";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {MantineProvider} from "@mantine/core";
import {I18nextProvider, initReactI18next} from "react-i18next";
import i18next from "i18next";
import ru from './locales/ru.js'

const init = async (socket) => {
    const i18n = i18next.createInstance()
    await i18n.use(initReactI18next).init({
        resources: {
            ru: {
                translation: ru,
            },
        },
        lng: 'ru',
        fallbackLng: 'ru',
        interpolation: {escapeValue: false},
    })

    const queryClient = new QueryClient();
    return (
        <MantineProvider>
            <I18nextProvider i18n={i18n}>
                <QueryClientProvider client={queryClient}>
                    <App socket={socket}/>
                </QueryClientProvider>
            </I18nextProvider>
        </MantineProvider>
    );
};

export default init;