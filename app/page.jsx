import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold">ダーツ大会エントリー</h1>
        <p>フォームへ進むには下のボタンを押してください。</p>
        <Link
          href="/darts"
          className="inline-block px-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 font-semibold"
        >
          エントリーフォームへ
        </Link>
      </div>
    </main>
  );
}