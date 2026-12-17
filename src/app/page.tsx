export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-bold">🏸 Đặt sân cầu lông</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Khung dự án đã sẵn sàng. Giao diện đặt sân sẽ được xây dựng theo thiết kế Figma.
      </p>
      <a className="text-sm text-emerald-600 underline" href="/api/health">
        Kiểm tra kết nối CSDL
      </a>
    </main>
  );
}
