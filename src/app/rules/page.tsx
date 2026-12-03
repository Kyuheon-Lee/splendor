import Link from "next/link";

const RULES = [
  {
    title: "차례마다 한 가지 행동",
    body: "토큰 가져오기, 카드 예약, 카드 구매 중 하나를 합니다.",
  },
  {
    title: "토큰 가져오기",
    body: "서로 다른 색 3개를 가져오거나, 4개 이상 남은 색이면 같은 색 2개를 가져옵니다. 토큰은 10개까지 가질 수 있고, 넘으면 남는 만큼 돌려놓습니다.",
  },
  {
    title: "카드 예약",
    body: "보드의 카드 한 장을 예약하고 마력(골드) 토큰 1개를 받습니다. 예약은 3장까지 할 수 있고, 마력 토큰은 어떤 색 대신으로든 쓸 수 있습니다.",
  },
  {
    title: "카드 구매",
    body: "카드에 적힌 토큰을 내고 가져옵니다. 가진 카드는 그 색의 영구 보너스가 되어 다음 구매 비용을 1씩 줄여줍니다.",
  },
  {
    title: "귀족 방문",
    body: "귀족이 요구하는 색별 카드 장수를 채우면 차례가 끝날 때 귀족이 찾아와 3점을 줍니다.",
  },
  {
    title: "승리",
    body: "누군가 15점에 도달하면 그 라운드를 끝까지 진행한 뒤 점수가 가장 높은 사람이 이깁니다. 동점이면 카드를 적게 가진 사람이 이깁니다.",
  },
];

export default function Rules() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="flex w-full max-w-2xl flex-col gap-8 rounded-3xl border border-mist/15 bg-dusk/60 p-8 backdrop-blur-md">
        <h1 className="font-display text-4xl font-bold text-starlight">게임 규칙</h1>

        <dl className="space-y-5">
          {RULES.map((rule) => (
            <div key={rule.title}>
              <dt className="font-display text-lg font-bold text-rune">{rule.title}</dt>
              <dd className="mt-1 leading-relaxed text-starlight/85">{rule.body}</dd>
            </div>
          ))}
        </dl>

        <Link href="/" className="w-fit text-mist transition-colors hover:text-starlight">
          ← 처음으로
        </Link>
      </div>
    </main>
  );
}
