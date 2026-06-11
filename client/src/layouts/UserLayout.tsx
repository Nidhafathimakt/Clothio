import { Outlet } from 'react-router-dom';
import Header from '../components/user/Header';
import Footer from '../components/user/Footer';

const UserLayout = () => (
  <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900 transition-colors">
    <Header />
    <main className="flex-grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default UserLayout;
