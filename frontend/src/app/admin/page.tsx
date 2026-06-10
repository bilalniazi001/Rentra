import { redirect } from 'next/navigation';

export default function AdminPage() {
  // Automatically redirect /admin to the admin dashboard
  redirect('/admin/dashboard');
}
