import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/Header';
import UsersPage from './pages/UsersPage';
import UserDetailPage from './pages/UserDetailPage';
import './styles/index.css';
import './styles/toast.css';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <Header />
          <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Routes>
              <Route path="/" element={<UsersPage />} />
              <Route path="/users/:id" element={<UserDetailPage />} />
            </Routes>
          </main>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
