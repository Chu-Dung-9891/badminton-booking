export default function Home() {
  return (
    <main className="mx-auto flex flex-1 max-w-2xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-bold text-slate-900">🏸 Đặt sân cầu lông</h1>
      <p className="text-slate-500">
        Khung dự án đã sẵn sàng. Giao diện đặt sân sẽ được xây dựng theo thiết kế Figma.
      </p>
      <a className="text-sm font-medium text-green-700 underline" href="/api/health">
        Kiểm tra kết nối CSDL
      </a>
    </main>
  );
}
