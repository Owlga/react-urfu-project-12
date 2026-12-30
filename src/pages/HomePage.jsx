import { Navigate } from 'react-router-dom';
import useAuthStore from "../store/auth.js";

function HomePage() {
    const token = useAuthStore((s) => s.token) ?? localStorage.getItem('token');

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return <div>главная страница</div>;
}

export default HomePage;