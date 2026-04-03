import { LoginForm } from "@/components/admin/login-form";

export default function AdminLoginPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-160px)] max-w-5xl items-center px-6 py-20 lg:px-8">
      <div className="grid w-full gap-10 lg:grid-cols-[1fr_460px]">
        <div className="space-y-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Admin access</p>
          <h1 className="text-5xl font-semibold tracking-tight text-white">Manage incoming website orders in one clean dashboard.</h1>
          <p className="max-w-xl text-lg leading-8 text-slate-300">
            Review customer details, update statuses, inspect saved designs, and export order data to Excel for production or ops workflows.
          </p>
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 text-sm leading-7 text-slate-300">
            Set <code className="rounded bg-slate-900 px-2 py-1 text-cyan-200">ADMIN_EMAIL</code>, <code className="rounded bg-slate-900 px-2 py-1 text-cyan-200">ADMIN_PASSWORD</code>, and <code className="rounded bg-slate-900 px-2 py-1 text-cyan-200">ADMIN_SECRET</code> in your environment for production.
          </div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
