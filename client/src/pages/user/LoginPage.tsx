import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginSchema, registerSchema, LoginForm, RegisterForm } from '../../validations/authSchema';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { login, register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'superAdmin') navigate('/super-admin');
      else if (user.role === 'admin') navigate('/admin');
      else navigate(from);
    }
  }, [isAuthenticated, user, navigate, from]);

  const onLogin = async (data: LoginForm) => {
    try {
      const loggedIn = await login(data.email, data.password);
      toast.success('Welcome back!');
      if (loggedIn.role === 'superAdmin') navigate('/super-admin');
      else if (loggedIn.role === 'admin') navigate('/admin');
      else navigate(from);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const onRegister = async (data: RegisterForm) => {
    try {
      await register({ name: data.name, email: data.email, phone: data.phone, password: data.password });
      toast.success('Registration successful! Please login.');
      setIsLogin(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 animate-fade-in">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="flex">
          <button
            type="button"
            className={`flex-1 py-4 text-center font-medium transition ${
              isLogin ? 'bg-gray-900 dark:bg-rose-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>
          <button
            type="button"
            className={`flex-1 py-4 text-center font-medium transition ${
              !isLogin ? 'bg-gray-900 dark:bg-rose-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
            onClick={() => setIsLogin(false)}
          >
            Sign Up
          </button>
        </div>

        <div className="p-8">
          {isLogin ? (
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input
                  {...loginForm.register('email')}
                  type="email"
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
                />
                {loginForm.formState.errors.email && (
                  <p className="text-red-500 text-sm mt-1">{loginForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input
                  {...loginForm.register('password')}
                  type="password"
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
                />
                {loginForm.formState.errors.password && (
                  <p className="text-red-500 text-sm mt-1">{loginForm.formState.errors.password.message}</p>
                )}
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <input type="checkbox" {...loginForm.register('rememberMe')} />
                  Remember me
                </label>
                <Link to="/forgot-password" className="text-sm text-rose-500 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <button
                type="submit"
                disabled={loginForm.formState.isSubmitting}
                className="w-full py-3 bg-gray-900 dark:bg-rose-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {loginForm.formState.isSubmitting ? 'Logging in...' : 'Login'}
              </button>
              {import.meta.env.DEV && (
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  Dev login: <strong>superadmin@clothio.com</strong> / <strong>SuperAdmin@123</strong>
                </p>
              )}
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-5">
              {(['name', 'email', 'phone', 'password', 'confirmPassword'] as const).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 capitalize">
                    {field === 'confirmPassword' ? 'Confirm Password' : field}
                  </label>
                  <input
                    {...registerForm.register(field)}
                    type={field.includes('password') ? 'password' : field === 'email' ? 'email' : 'text'}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                  {registerForm.formState.errors[field] && (
                    <p className="text-red-500 text-sm mt-1">{registerForm.formState.errors[field]?.message}</p>
                  )}
                </div>
              ))}
              <button
                type="submit"
                disabled={registerForm.formState.isSubmitting}
                className="w-full py-3 bg-gray-900 dark:bg-rose-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {registerForm.formState.isSubmitting ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
