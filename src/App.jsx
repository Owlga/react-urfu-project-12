import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {BrowserRouter, Route, Routes} from 'react-router-dom';
import {Box, Flex, MantineProvider} from '@mantine/core';
import LoginPage from './pages/LoginPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import SignupPage from "./pages/SignupPage.jsx";
import Header from "./components/Header.jsx";

const queryClient = new QueryClient();

function App({socket}) {
    return (
        <MantineProvider>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <Flex direction="column" h="100dvh">
                        <Header/>
                        <Box flex={1} mih={0} style={{overflowY: 'auto'}}>
                            <Routes>
                                <Route path="/" element={<HomePage socket={socket}/>}/>
                                <Route path="/login" element={<LoginPage/>}/>
                                <Route path="/signup" element={<SignupPage/>}/>
                                <Route path="*" element={<NotFoundPage/>}/>
                            </Routes>
                        </Box>
                    </Flex>
                </BrowserRouter>
            </QueryClientProvider>
        </MantineProvider>
    );
}

export default App;