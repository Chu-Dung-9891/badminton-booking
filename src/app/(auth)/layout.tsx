// Khung chung cho trang Đăng nhập / Đăng ký: thẻ trắng giữa màn hình
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
        {children}
      </div>
    </main>
  );
}
