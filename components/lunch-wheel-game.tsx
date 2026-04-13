"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_OPTIONS = [
  "Din Tai Fung",
  "Madam Kwan's",
  "Sushi Zanmai",
  "Fong Lye",
  "Nando's",
  "BBQ Plaza",
  "Boat Noodle",
  "Mr. Dakgalbi",
  "Oriental Kopi",
  "PappaRich",
];

const SEGMENT_COLORS = [
  "#f76c5e",
  "#ff9f1c",
  "#ffd166",
  "#4cb944",
  "#2a9d8f",
  "#00a6fb",
  "#5e60ce",
  "#9c4dcc",
  "#d94f70",
  "#ff6f61",
];

const SPIN_DURATION_MS = 5600;

function parseOptions(text: string) {
  return Array.from(
    new Set(
      text
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ).slice(0, 18);
}

function shuffleOptions(items: string[]) {
  const next = [...items];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const current = next[index];
    next[index] = next[randomIndex];
    next[randomIndex] = current;
  }

  return next;
}

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number,
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;

  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function describeSlice(startAngle: number, endAngle: number) {
  const start = polarToCartesian(50, 50, 46, endAngle);
  const end = polarToCartesian(50, 50, 46, startAngle);
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  return [
    "M",
    "50",
    "50",
    "L",
    start.x.toFixed(3),
    start.y.toFixed(3),
    "A",
    "46",
    "46",
    "0",
    largeArcFlag.toString(),
    "0",
    end.x.toFixed(3),
    end.y.toFixed(3),
    "Z",
  ].join(" ");
}

function splitLabel(label: string) {
  const words = label.split(/\s+/);

  if (label.length <= 10 || words.length === 1) {
    return [label];
  }

  if (words.length === 2) {
    return words;
  }

  const middle = Math.ceil(words.length / 2);

  return [words.slice(0, middle).join(" "), words.slice(middle).join(" ")];
}

export default function LunchWheelGame() {
  const [optionsText, setOptionsText] = useState(DEFAULT_OPTIONS.join("\n"));
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [winningIndex, setWinningIndex] = useState<number | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const options = parseOptions(optionsText);
  const optionCount = options.length;
  const sliceAngle = optionCount > 0 ? 360 / optionCount : 0;
  const canSpin = optionCount > 1 && !isSpinning;
  const labelFontSize =
    optionCount > 12 ? 2.7 : optionCount > 10 ? 3 : optionCount > 8 ? 3.4 : 3.8;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function replaceOptions(nextOptions: string[]) {
    setOptionsText(nextOptions.join("\n"));
  }

  function handleOptionsTextChange(nextValue: string) {
    setOptionsText(nextValue);
    setResult(null);
    setWinningIndex(null);
  }

  function handleSpin() {
    if (!canSpin) {
      return;
    }

    const nextIndex = Math.floor(Math.random() * optionCount);
    const extraTurns = 5 + Math.floor(Math.random() * 4);
    const centerOffset = nextIndex * sliceAngle + sliceAngle / 2;
    const targetRotation = rotation + extraTurns * 360 + (360 - centerOffset);
    const winner = options[nextIndex];

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setIsSpinning(true);
    setResult(null);
    setWinningIndex(null);
    setRotation(targetRotation);

    timeoutRef.current = setTimeout(() => {
      setIsSpinning(false);
      setResult(winner);
      setWinningIndex(nextIndex);
      setHistory((current) => [winner, ...current.filter((item) => item !== winner)].slice(0, 4));
    }, SPIN_DURATION_MS);
  }

  function handleShuffle() {
    if (isSpinning) {
      return;
    }

    replaceOptions(shuffleOptions(options));
    setResult(null);
    setWinningIndex(null);
  }

  function handleRemoveWinner() {
    if (isSpinning || !result) {
      return;
    }

    replaceOptions(options.filter((item) => item !== result));
    setHistory((current) => current.filter((item) => item !== result));
    setResult(null);
    setWinningIndex(null);
  }

  function handleReset() {
    if (isSpinning) {
      return;
    }

    setOptionsText(DEFAULT_OPTIONS.join("\n"));
    setRotation(0);
    setResult(null);
    setWinningIndex(null);
    setHistory([]);
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex flex-col gap-6">
          <div className="panel-surface overflow-hidden rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[#41241a]/10 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#8a4a2d]">
                Mid Valley Lunch Wheel
              </span>
              <span className="rounded-full bg-[#2f1a13] px-3 py-1 text-xs font-medium text-[#fff3df]">
                今天中午别再纠结
              </span>
            </div>
            <div className="mt-6 max-w-2xl">
              <h1 className="text-4xl font-semibold leading-tight text-[#26140f] sm:text-6xl">
                一按开转，
                <br />
                午餐马上定案。
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#5b4339] sm:text-lg">
                为 Mid Valley 午餐选择做一个更像小游戏的轮盘。候选餐厅可以直接改，一行一个，按下就抽。
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.5rem] border border-white/60 bg-white/70 p-4 shadow-[0_14px_40px_rgba(85,48,33,0.08)]">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8b6a5d]">候选数</p>
                <p className="mt-2 text-3xl font-semibold text-[#24120d]">{optionCount}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/60 bg-white/70 p-4 shadow-[0_14px_40px_rgba(85,48,33,0.08)]">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8b6a5d]">最近结果</p>
                <p className="mt-2 truncate text-2xl font-semibold text-[#24120d]">
                  {result ?? "等待开转"}
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/60 bg-white/70 p-4 shadow-[0_14px_40px_rgba(85,48,33,0.08)]">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8b6a5d]">玩法建议</p>
                <p className="mt-2 text-sm font-medium leading-6 text-[#24120d]">
                  抽到就去，吃过就移除
                </p>
              </div>
            </div>
          </div>

          <div className="panel-surface rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-[#26140f]">午餐候选池</h2>
                <p className="mt-1 text-sm text-[#6b5147]">一行一个，自动去重，最多保留 18 项。</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleShuffle}
                  disabled={isSpinning || optionCount < 2}
                  className="rounded-full border border-[#41241a]/10 bg-white/70 px-4 py-2 text-sm font-medium text-[#3a2117] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  打乱顺序
                </button>
                <button
                  type="button"
                  onClick={handleRemoveWinner}
                  disabled={isSpinning || !result}
                  className="rounded-full border border-[#41241a]/10 bg-white/70 px-4 py-2 text-sm font-medium text-[#3a2117] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  移除当前结果
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isSpinning}
                  className="rounded-full bg-[#2f1a13] px-4 py-2 text-sm font-semibold text-[#fff4de] transition hover:bg-[#23120d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  恢复默认
                </button>
              </div>
            </div>

            <textarea
              value={optionsText}
              onChange={(event) => handleOptionsTextChange(event.target.value)}
              disabled={isSpinning}
              spellCheck={false}
              className="mt-5 min-h-56 w-full rounded-[1.75rem] border border-[#41241a]/10 bg-[#fff9f1] px-5 py-4 text-base leading-7 text-[#2b1812] outline-none ring-0 placeholder:text-[#a3877a] focus:border-[#dd7a4d] disabled:cursor-not-allowed disabled:opacity-70"
              placeholder={"Din Tai Fung\nSushi Zanmai\nNando's"}
            />

            <div className="mt-5 flex flex-wrap gap-2">
              {options.map((option, index) => {
                const isWinner = option === result && winningIndex !== null;

                return (
                  <span
                    key={option}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition ${
                      isWinner
                        ? "border-transparent bg-[#2f1a13] text-[#fff3df]"
                        : "border-[#41241a]/10 bg-white/75 text-[#503429]"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: SEGMENT_COLORS[index % SEGMENT_COLORS.length] }}
                    />
                    {option}
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div className="panel-surface flex flex-col rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-[#26140f]">开转</h2>
                <p className="mt-1 text-sm text-[#6b5147]">顶部指针停在哪一格，今天午餐就去哪一间。</p>
              </div>
              <button
                type="button"
                onClick={handleSpin}
                disabled={!canSpin}
                className="rounded-full bg-[#f26d4a] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(242,109,74,0.35)] transition hover:bg-[#e95d38] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSpinning ? "转动中..." : "开始抽午餐"}
              </button>
            </div>

            <div className="relative mx-auto mt-6 aspect-square w-full max-w-[34rem]">
              <div className="absolute left-1/2 top-0 z-30 h-0 w-0 -translate-x-1/2 border-x-[22px] border-b-[34px] border-x-transparent border-b-[#2f1a13] drop-shadow-[0_12px_20px_rgba(47,26,19,0.25)]" />
              <div className="absolute inset-0 rounded-full border-[14px] border-white/75 bg-[#fff5e7] shadow-[0_30px_90px_rgba(104,58,38,0.18)]" />
              <div className="absolute inset-[16px] rounded-full border-[10px] border-[#ffe0c2] bg-[#fffaf2]" />
              <div className="absolute inset-[26px] overflow-hidden rounded-full border border-white/40">
                <div
                  className="h-full w-full transition-[transform] duration-[5600ms] [transition-timing-function:cubic-bezier(0.16,0.95,0.24,1)]"
                  style={{ transform: `rotate(${rotation}deg)` }}
                >
                  <svg viewBox="0 0 100 100" className="h-full w-full">
                    {options.map((option, index) => {
                      const startAngle = index * sliceAngle;
                      const endAngle = startAngle + sliceAngle;
                      const middleAngle = startAngle + sliceAngle / 2;
                      const textPoint = polarToCartesian(50, 50, 28, middleAngle);
                      const textRotation =
                        middleAngle > 90 && middleAngle < 270
                          ? middleAngle + 180
                          : middleAngle;
                      const lines = splitLabel(option);

                      return (
                        <g key={`${option}-${index}`}>
                          <path
                            d={describeSlice(startAngle, endAngle)}
                            fill={SEGMENT_COLORS[index % SEGMENT_COLORS.length]}
                            stroke="rgba(255,255,255,0.62)"
                            strokeWidth="0.85"
                          />
                          <text
                            x={textPoint.x}
                            y={textPoint.y}
                            fill="#fffaf0"
                            fontSize={labelFontSize}
                            fontWeight="700"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(${textRotation}, ${textPoint.x}, ${textPoint.y})`}
                            style={{ letterSpacing: "0.02em" }}
                          >
                            {lines.map((line, lineIndex) => (
                              <tspan
                                key={`${line}-${lineIndex}`}
                                x={textPoint.x}
                                dy={
                                  lineIndex === 0
                                    ? lines.length === 1
                                      ? 0
                                      : -2.1
                                    : 4.2
                                }
                              >
                                {line}
                              </tspan>
                            ))}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
              <div className="absolute left-1/2 top-1/2 z-20 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/60 bg-[#2f1a13] text-center text-[#fff3df] shadow-[0_18px_35px_rgba(47,26,19,0.28)]">
                <span className="text-[0.65rem] uppercase tracking-[0.32em] text-[#d8ae8c]">
                  Lunch
                </span>
                <span className="mt-1 text-lg font-semibold">Wheel</span>
              </div>
            </div>

            <div
              aria-live="polite"
              className="mt-6 rounded-[1.75rem] bg-[#2f1a13] px-5 py-5 text-[#fff7f2]"
            >
              <p className="text-xs uppercase tracking-[0.28em] text-[#d8ae8c]">Result</p>
              <p className="mt-2 text-3xl font-semibold">
                {isSpinning ? "正在决定今天吃什么..." : result ?? "按下按钮开始抽签"}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#f0d5c7]">
                {optionCount > 1
                  ? "如果抽到的餐厅最近刚吃过，直接点“移除当前结果”再转一次。"
                  : "至少保留两个选项，轮盘才有意义。"}
              </p>
            </div>
          </div>

          <div className="panel-surface rounded-[2rem] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-[#26140f]">最近抽中</h2>
                <p className="mt-1 text-sm text-[#6b5147]">保留最近 4 次结果，方便你们快速排除。</p>
              </div>
              <span className="rounded-full border border-[#41241a]/10 bg-white/70 px-3 py-1 text-xs font-medium text-[#6b5147]">
                轮盘策略
              </span>
            </div>
            <div className="mt-5 grid gap-3">
              {history.length > 0 ? (
                history.map((item, index) => (
                  <div
                    key={`${item}-${index}`}
                    className="flex items-center justify-between rounded-[1.5rem] border border-white/70 bg-white/75 px-4 py-4 shadow-[0_12px_32px_rgba(74,41,28,0.08)]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff1dc] text-sm font-semibold text-[#8a4a2d]">
                        {index + 1}
                      </span>
                      <span className="text-lg font-semibold text-[#2b1812]">{item}</span>
                    </div>
                    <span className="text-sm font-medium text-[#7b5a4c]">
                      {index === 0 ? "刚刚抽到" : "保留参考"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-[1.5rem] border border-dashed border-[#41241a]/15 bg-white/55 px-4 py-6 text-sm leading-7 text-[#7b5a4c]">
                  还没有抽过。先转一次，把“今天吃什么”这件事交给运气。
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
