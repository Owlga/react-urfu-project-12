import {BrowserRouter, Route, Routes} from 'react-router-dom';
import LoginPage from "./LoginPage.jsx";
import {MantineProvider} from "@mantine/core";


function App() {
    return (
        <MantineProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<div>главная страница</div>}/>
                    <Route path="/login" element={<LoginPage/>}/>
                    <Route path="*" element={<div> Не найдено </div>}/>
                </Routes>
            </BrowserRouter>

        </MantineProvider>
    );
}

export default App;
