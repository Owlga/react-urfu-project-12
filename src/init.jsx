// src/init.jsx
import App from "./App.jsx";

const init = async (socket) => {
    // здесь появятся экземпляр i18n, клиент запросов и хранилища
    return <App socket={socket}/>;
};

export default init;