import Link from "next/link";

export default function Lobby() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 p-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="font-display text-6xl font-bold tracking-tight text-starlight drop-shadow-[0_0_30px_rgb(233_185_92/0.35)] sm:text-7xl">
          Splendor
        </h1>
        <p className="font-display text-2xl text-rune">원소의 마스터들</p>
        <p className="max-w-sm text-mist">
          바람, 물, 대지, 불, 공허의 정수를 모아 마법서를 손에 넣으세요. 15점을 먼저 모으는 쪽이 이깁니다.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/game"
          className="rounded-xl bg-rune px-8 py-3.5 text-lg font-bold text-amber-950 shadow-[0_6px_20px_rgb(233_185_92/0.35)] transition-transform hover:scale-105"
        >
          게임 시작
        </Link>
        <Link
          href="/rules"
          className="rounded-xl border border-mist/30 bg-dusk/50 px-8 py-3.5 text-lg text-starlight backdrop-blur transition-colors hover:border-rune/60"
        >
          규칙 보기
        </Link>
      </div>
    </main>
  );
}
