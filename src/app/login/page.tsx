import LoginClient from '@/components/LoginClient';

/** Page metadata merged with the root layout title template. */
export const metadata = { title: 'Sign in' };

/** Static authentication route (`/login/`) delegating session calls to the client boundary. */
export default function LoginPage() {
  return <LoginClient />;
}
