"use client";

import {
  Children,
  KeyboardEvent,
  ReactNode,
  TouchEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Bebas_Neue, Noto_Sans_JP } from "next/font/google";

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas-neue" });
const noto = Noto_Sans_JP({ subsets: ["latin"], weight: ["900"], variable: "--font-noto-sans-jp" });

type LeaderRow = {
  rank: 1 | 2 | 3;
  name: string;
  team: string;
  teamName: string;
  value: string | number;
};

type LeadersConfig = {
  top3Metrics: string[];
  miniMetrics: string[];
  leaders: Record<string, LeaderRow[]>;
};

type StandingRow = {
  pos: number;
  name: string;
  abbr: string;
  w: number;
  l: number;
  pct: number;
  runs: number;
  ops: string;
  avg: string;
  hr: number;
  obp: string;
  slg: string;
  isod: string;
  isop: string;
  bb_rate_hit: string;
  k_rate_hit: string;
  bb_k_diff_hit: string;
  runs_allowed: number;
  era: string;
  cg: number;
  bb_rate_pitch: string;
  k_rate_pitch: string;
  k_bb_diff_pitch: string;
};

type LeaderTab = {
  id: string;
  panelId: string;
  label: string;
  type: "leaders";
  title: string;
  subtitle: string;
  config: LeadersConfig;
};

type StandingsTab = {
  id: string;
  panelId: string;
  label: string;
  type: "standings";
  title: string;
  subtitle: string;
  rows: StandingRow[];
};

type TabItem = LeaderTab | StandingsTab;

const data: {
  battersCL: LeadersConfig;
  pitchersCL: LeadersConfig;
  battersPL: LeadersConfig;
  pitchersPL: LeadersConfig;
  standings: { cl: StandingRow[]; pl: StandingRow[] };
} = {
  battersCL: {
    top3Metrics: ["OPS", "打率", "本塁打"],
    miniMetrics: ["出塁率", "長打率", "打点", "安打", "盗塁"],
    leaders: {
      OPS: [
        { rank: 1, name: "村上 宗隆", team: "team-S", teamName: "東京ヤクルト", value: "1.045" },
        { rank: 2, name: "佐藤 輝明", team: "team-H", teamName: "阪神", value: "1.008" },
        { rank: 3, name: "坂本 勇人", team: "team-G", teamName: "巨人", value: "0.987" },
      ],
      打率: [
        { rank: 1, name: "近本 光司", team: "team-H", teamName: "阪神", value: ".332" },
        { rank: 2, name: "牧 秀悟", team: "team-DB", teamName: "DeNA", value: ".325" },
        { rank: 3, name: "村上 宗隆", team: "team-S", teamName: "東京ヤクルト", value: ".318" },
      ],
      本塁打: [
        { rank: 1, name: "岡本 和真", team: "team-G", teamName: "巨人", value: 41 },
        { rank: 2, name: "村上 宗隆", team: "team-S", teamName: "東京ヤクルト", value: 40 },
        { rank: 3, name: "佐藤 輝明", team: "team-H", teamName: "阪神", value: 34 },
      ],
      出塁率: [{ rank: 1, name: "村上 宗隆", team: "team-S", teamName: "東京ヤクルト", value: ".436" }],
      長打率: [{ rank: 1, name: "岡本 和真", team: "team-G", teamName: "巨人", value: ".581" }],
      打点: [{ rank: 1, name: "岡本 和真", team: "team-G", teamName: "巨人", value: 118 }],
      安打: [{ rank: 1, name: "近本 光司", team: "team-H", teamName: "阪神", value: 181 }],
      盗塁: [{ rank: 1, name: "中野 拓夢", team: "team-H", teamName: "阪神", value: 38 }],
    },
  },
  pitchersCL: {
    top3Metrics: ["最多勝", "防御率", "セーブ"],
    miniMetrics: ["奪三振", "被打率", "WHIP", "QS", "HLD"],
    leaders: {
      最多勝: [
        { rank: 1, name: "才木 浩人", team: "team-H", teamName: "阪神", value: 16 },
        { rank: 2, name: "戸郷 翔征", team: "team-G", teamName: "巨人", value: 15 },
        { rank: 3, name: "今永 昇太", team: "team-DB", teamName: "DeNA", value: 14 },
      ],
      防御率: [
        { rank: 1, name: "大瀬良 大地", team: "team-C", teamName: "広島", value: "1.98" },
        { rank: 2, name: "小笠原 慎之介", team: "team-D", teamName: "中日", value: "2.21" },
        { rank: 3, name: "山﨑 伊織", team: "team-G", teamName: "巨人", value: "2.32" },
      ],
      セーブ: [
        { rank: 1, name: "湯浅 京己", team: "team-H", teamName: "阪神", value: 38 },
        { rank: 2, name: "マルティネス", team: "team-D", teamName: "中日", value: 35 },
        { rank: 3, name: "山﨑 康晃", team: "team-DB", teamName: "DeNA", value: 32 },
      ],
      奪三振: [{ rank: 1, name: "才木 浩人", team: "team-H", teamName: "阪神", value: 198 }],
      被打率: [{ rank: 1, name: "戸郷 翔征", team: "team-G", teamName: "巨人", value: ".202" }],
      WHIP: [{ rank: 1, name: "今永 昇太", team: "team-DB", teamName: "DeNA", value: "0.97" }],
      QS: [{ rank: 1, name: "小笠原 慎之介", team: "team-D", teamName: "中日", value: 22 }],
      HLD: [{ rank: 1, name: "清水 昭信", team: "team-S", teamName: "東京ヤクルト", value: 33 }],
    },
  },
  battersPL: {
    top3Metrics: ["OPS", "打率", "本塁打"],
    miniMetrics: ["出塁率", "長打率", "打点", "安打", "盗塁"],
    leaders: {
      OPS: [
        { rank: 1, name: "近藤 健介", team: "team-Hs", teamName: "福岡ソフトバンク", value: "1.012" },
        { rank: 2, name: "森 友哉", team: "team-Bs", teamName: "オリックス", value: "0.989" },
        { rank: 3, name: "万波 中正", team: "team-F", teamName: "日本ハム", value: "0.957" },
      ],
      打率: [
        { rank: 1, name: "吉田 正尚", team: "team-Bs", teamName: "オリックス", value: ".345" },
        { rank: 2, name: "柳田 悠岐", team: "team-Hs", teamName: "福岡ソフトバンク", value: ".332" },
        { rank: 3, name: "荻野 貴司", team: "team-M", teamName: "ロッテ", value: ".321" },
      ],
      本塁打: [
        { rank: 1, name: "万波 中正", team: "team-F", teamName: "日本ハム", value: 39 },
        { rank: 2, name: "浅村 栄斗", team: "team-E", teamName: "楽天", value: 35 },
        { rank: 3, name: "山川 穂高", team: "team-Hs", teamName: "福岡ソフトバンク", value: 32 },
      ],
      出塁率: [{ rank: 1, name: "近藤 健介", team: "team-Hs", teamName: "福岡ソフトバンク", value: ".438" }],
      長打率: [{ rank: 1, name: "万波 中正", team: "team-F", teamName: "日本ハム", value: ".595" }],
      打点: [{ rank: 1, name: "浅村 栄斗", team: "team-E", teamName: "楽天", value: 114 }],
      安打: [{ rank: 1, name: "源田 壮亮", team: "team-L", teamName: "西武", value: 178 }],
      盗塁: [{ rank: 1, name: "周東 佑京", team: "team-Hs", teamName: "福岡ソフトバンク", value: 43 }],
    },
  },
  pitchersPL: {
    top3Metrics: ["最多勝", "防御率", "セーブ"],
    miniMetrics: ["奪三振", "被打率", "WHIP", "QS", "HLD"],
    leaders: {
      最多勝: [
        { rank: 1, name: "山本 由伸", team: "team-Bs", teamName: "オリックス", value: 17 },
        { rank: 2, name: "佐々木 朗希", team: "team-M", teamName: "ロッテ", value: 15 },
        { rank: 3, name: "東浜 巨", team: "team-Hs", teamName: "福岡ソフトバンク", value: 14 },
      ],
      防御率: [
        { rank: 1, name: "山本 由伸", team: "team-Bs", teamName: "オリックス", value: "1.78" },
        { rank: 2, name: "佐々木 朗希", team: "team-M", teamName: "ロッテ", value: "1.95" },
        { rank: 3, name: "上沢 直之", team: "team-F", teamName: "日本ハム", value: "2.10" },
      ],
      セーブ: [
        { rank: 1, name: "オスナ", team: "team-Hs", teamName: "福岡ソフトバンク", value: 41 },
        { rank: 2, name: "平野 佳寿", team: "team-Bs", teamName: "オリックス", value: 36 },
        { rank: 3, name: "松井 裕樹", team: "team-E", teamName: "楽天", value: 33 },
      ],
      奪三振: [{ rank: 1, name: "佐々木 朗希", team: "team-M", teamName: "ロッテ", value: 221 }],
      被打率: [{ rank: 1, name: "山本 由伸", team: "team-Bs", teamName: "オリックス", value: ".188" }],
      WHIP: [{ rank: 1, name: "山本 由伸", team: "team-Bs", teamName: "オリックス", value: "0.88" }],
      QS: [{ rank: 1, name: "山本 由伸", team: "team-Bs", teamName: "オリックス", value: 24 }],
      HLD: [{ rank: 1, name: "宮西 尚生", team: "team-F", teamName: "日本ハム", value: 34 }],
    },
  },
  standings: {
    cl: [
      {
        pos: 1,
        name: "阪神タイガース",
        abbr: "team-H",
        w: 87,
        l: 53,
        pct: 0.621,
        runs: 624,
        ops: ".743",
        avg: ".265",
        hr: 132,
        obp: ".341",
        slg: ".402",
        isod: ".076",
        isop: ".137",
        bb_rate_hit: "10.5%",
        k_rate_hit: "17.9%",
        bb_k_diff_hit: "-7.4%",
        runs_allowed: 498,
        era: "3.11",
        cg: 6,
        bb_rate_pitch: "7.2%",
        k_rate_pitch: "22.8%",
        k_bb_diff_pitch: "15.6%",
      },
      {
        pos: 2,
        name: "広島東洋カープ",
        abbr: "team-C",
        w: 82,
        l: 58,
        pct: 0.586,
        runs: 589,
        ops: ".712",
        avg: ".258",
        hr: 124,
        obp: ".329",
        slg: ".383",
        isod: ".071",
        isop: ".125",
        bb_rate_hit: "9.4%",
        k_rate_hit: "19.8%",
        bb_k_diff_hit: "-10.4%",
        runs_allowed: 512,
        era: "3.26",
        cg: 8,
        bb_rate_pitch: "8.1%",
        k_rate_pitch: "23.5%",
        k_bb_diff_pitch: "15.4%",
      },
      {
        pos: 3,
        name: "横浜DeNAベイスターズ",
        abbr: "team-DB",
        w: 78,
        l: 62,
        pct: 0.557,
        runs: 601,
        ops: ".728",
        avg: ".262",
        hr: 147,
        obp: ".336",
        slg: ".392",
        isod: ".074",
        isop: ".130",
        bb_rate_hit: "8.7%",
        k_rate_hit: "19.2%",
        bb_k_diff_hit: "-10.5%",
        runs_allowed: 544,
        era: "3.41",
        cg: 7,
        bb_rate_pitch: "7.8%",
        k_rate_pitch: "22.1%",
        k_bb_diff_pitch: "14.3%",
      },
      {
        pos: 4,
        name: "読売ジャイアンツ",
        abbr: "team-G",
        w: 72,
        l: 68,
        pct: 0.514,
        runs: 573,
        ops: ".701",
        avg: ".254",
        hr: 135,
        obp: ".323",
        slg: ".378",
        isod: ".069",
        isop: ".124",
        bb_rate_hit: "8.9%",
        k_rate_hit: "20.5%",
        bb_k_diff_hit: "-11.6%",
        runs_allowed: 558,
        era: "3.57",
        cg: 5,
        bb_rate_pitch: "8.4%",
        k_rate_pitch: "21.2%",
        k_bb_diff_pitch: "12.8%",
      },
      {
        pos: 5,
        name: "東京ヤクルトスワローズ",
        abbr: "team-S",
        w: 65,
        l: 75,
        pct: 0.464,
        runs: 548,
        ops: ".695",
        avg: ".251",
        hr: 126,
        obp: ".318",
        slg: ".377",
        isod: ".067",
        isop: ".126",
        bb_rate_hit: "9.9%",
        k_rate_hit: "21.4%",
        bb_k_diff_hit: "-11.5%",
        runs_allowed: 603,
        era: "3.89",
        cg: 4,
        bb_rate_pitch: "9.5%",
        k_rate_pitch: "20.5%",
        k_bb_diff_pitch: "11.0%",
      },
      {
        pos: 6,
        name: "中日ドラゴンズ",
        abbr: "team-D",
        w: 55,
        l: 85,
        pct: 0.393,
        runs: 472,
        ops: ".641",
        avg: ".243",
        hr: 95,
        obp: ".302",
        slg: ".339",
        isod: ".059",
        isop: ".096",
        bb_rate_hit: "8.1%",
        k_rate_hit: "21.9%",
        bb_k_diff_hit: "-13.8%",
        runs_allowed: 589,
        era: "3.84",
        cg: 3,
        bb_rate_pitch: "8.8%",
        k_rate_pitch: "19.1%",
        k_bb_diff_pitch: "10.3%",
      },
    ],
    pl: [
      {
        pos: 1,
        name: "オリックス・バファローズ",
        abbr: "team-Bs",
        w: 88,
        l: 52,
        pct: 0.629,
        runs: 618,
        ops: ".756",
        avg: ".269",
        hr: 152,
        obp: ".347",
        slg: ".409",
        isod: ".078",
        isop: ".140",
        bb_rate_hit: "10.2%",
        k_rate_hit: "18.5%",
        bb_k_diff_hit: "-8.3%",
        runs_allowed: 471,
        era: "2.89",
        cg: 9,
        bb_rate_pitch: "6.9%",
        k_rate_pitch: "24.1%",
        k_bb_diff_pitch: "17.2%",
      },
      {
        pos: 2,
        name: "福岡ソフトバンクホークス",
        abbr: "team-Hs",
        w: 84,
        l: 56,
        pct: 0.6,
        runs: 603,
        ops: ".742",
        avg: ".266",
        hr: 138,
        obp: ".339",
        slg: ".403",
        isod: ".073",
        isop: ".137",
        bb_rate_hit: "9.1%",
        k_rate_hit: "19.3%",
        bb_k_diff_hit: "-10.2%",
        runs_allowed: 512,
        era: "3.12",
        cg: 7,
        bb_rate_pitch: "7.5%",
        k_rate_pitch: "23.9%",
        k_bb_diff_pitch: "16.4%",
      },
      {
        pos: 3,
        name: "千葉ロッテマリーンズ",
        abbr: "team-M",
        w: 76,
        l: 64,
        pct: 0.543,
        runs: 567,
        ops: ".703",
        avg: ".257",
        hr: 126,
        obp: ".329",
        slg: ".374",
        isod: ".072",
        isop: ".120",
        bb_rate_hit: "9.8%",
        k_rate_hit: "20.7%",
        bb_k_diff_hit: "-10.9%",
        runs_allowed: 541,
        era: "3.45",
        cg: 6,
        bb_rate_pitch: "8.2%",
        k_rate_pitch: "22.6%",
        k_bb_diff_pitch: "14.4%",
      },
      {
        pos: 4,
        name: "東北楽天ゴールデンイーグルス",
        abbr: "team-E",
        w: 70,
        l: 70,
        pct: 0.5,
        runs: 552,
        ops: ".689",
        avg: ".252",
        hr: 122,
        obp: ".322",
        slg: ".367",
        isod: ".070",
        isop: ".115",
        bb_rate_hit: "8.7%",
        k_rate_hit: "21.2%",
        bb_k_diff_hit: "-12.5%",
        runs_allowed: 559,
        era: "3.71",
        cg: 4,
        bb_rate_pitch: "8.9%",
        k_rate_pitch: "21.0%",
        k_bb_diff_pitch: "12.1%",
      },
      {
        pos: 5,
        name: "北海道日本ハムファイターズ",
        abbr: "team-F",
        w: 64,
        l: 76,
        pct: 0.457,
        runs: 521,
        ops: ".668",
        avg: ".247",
        hr: 118,
        obp: ".313",
        slg: ".355",
        isod: ".066",
        isop: ".108",
        bb_rate_hit: "8.5%",
        k_rate_hit: "22.8%",
        bb_k_diff_hit: "-14.3%",
        runs_allowed: 586,
        era: "3.92",
        cg: 3,
        bb_rate_pitch: "9.3%",
        k_rate_pitch: "20.7%",
        k_bb_diff_pitch: "11.4%",
      },
      {
        pos: 6,
        name: "埼玉西武ライオンズ",
        abbr: "team-L",
        w: 56,
        l: 84,
        pct: 0.4,
        runs: 477,
        ops: ".629",
        avg: ".238",
        hr: 102,
        obp: ".301",
        slg: ".328",
        isod: ".063",
        isop: ".090",
        bb_rate_hit: "7.6%",
        k_rate_hit: "23.5%",
        bb_k_diff_hit: "-15.9%",
        runs_allowed: 612,
        era: "4.08",
        cg: 2,
        bb_rate_pitch: "9.8%",
        k_rate_pitch: "19.8%",
        k_bb_diff_pitch: "10.0%",
      },
    ],
  },
};
const TAB_ITEMS: TabItem[] = [
  {
    id: "tab-cl-batters",
    panelId: "panel-cl-batters",
    label: "セ打撃成績",
    type: "leaders",
    title: "セ・リーグ 打撃リーダー",
    subtitle: "OPS / 打率 / 本塁打 TOP3",
    config: data.battersCL,
  },
  {
    id: "tab-cl-pitchers",
    panelId: "panel-cl-pitchers",
    label: "セ投球成績",
    type: "leaders",
    title: "セ・リーグ 投球リーダー",
    subtitle: "勝利数・防御率・セーブ TOP3",
    config: data.pitchersCL,
  },
  {
    id: "tab-pl-batters",
    panelId: "panel-pl-batters",
    label: "パ打撃成績",
    type: "leaders",
    title: "パ・リーグ 打撃リーダー",
    subtitle: "OPS / 打率 / 本塁打 TOP3",
    config: data.battersPL,
  },
  {
    id: "tab-pl-pitchers",
    panelId: "panel-pl-pitchers",
    label: "パ投球成績",
    type: "leaders",
    title: "パ・リーグ 投球リーダー",
    subtitle: "勝利数・防御率・セーブ TOP3",
    config: data.pitchersPL,
  },
  {
    id: "tab-cl-standings",
    panelId: "panel-cl-standings",
    label: "セ順位表",
    type: "standings",
    title: "セ・リーグ 順位表",
    subtitle: "Sticky列＋横スクロールで全指標をチェック",
    rows: data.standings.cl,
  },
  {
    id: "tab-pl-standings",
    panelId: "panel-pl-standings",
    label: "パ順位表",
    type: "standings",
    title: "パ・リーグ 順位表",
    subtitle: "打撃・投球派生指標の一覧ビュー",
    rows: data.standings.pl,
  },
];

const STANDINGS_COLUMNS: Array<{ key: keyof StandingRow; label: string }> = [
  { key: "runs", label: "得点" },
  { key: "ops", label: "OPS" },
  { key: "avg", label: "打率" },
  { key: "hr", label: "本塁打" },
  { key: "obp", label: "出塁率" },
  { key: "slg", label: "長打率" },
  { key: "isod", label: "IsoD" },
  { key: "isop", label: "IsoP" },
  { key: "bb_rate_hit", label: "BB％" },
  { key: "k_rate_hit", label: "K％" },
  { key: "bb_k_diff_hit", label: "BB－K％" },
  { key: "runs_allowed", label: "失点" },
  { key: "era", label: "防御率" },
  { key: "cg", label: "完投" },
  { key: "bb_rate_pitch", label: "BB％(投)" },
  { key: "k_rate_pitch", label: "K％(投)" },
  { key: "k_bb_diff_pitch", label: "K－BB％(投)" },
];
export default function LeadersPage() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    console.info("[leaders] ready panels:", TAB_ITEMS.length);
  }, []);

  const handleSelect = (index: number) => {
    setActiveIndex(index);
  };

  const handleSwipe = (direction: "prev" | "next") => {
    setActiveIndex((prev) => {
      if (direction === "prev") {
        return prev === 0 ? prev : prev - 1;
      }
      if (direction === "next") {
        return prev === TAB_ITEMS.length - 1 ? prev : prev + 1;
      }
      return prev;
    });
  };

  return (
    <main className={`leaders-page ${noto.className} ${bebas.variable}`}>
      <div className="leaders-shell">
        <header className="leaders-header">
          <div className="leaders-hero">
            <span className="leaders-chip">NPB 2025 SNAPSHOT</span>
            <h1 className="leaders-title">セ・パ 打撃・投球リーダー＆順位表</h1>
            <p className="leaders-subcopy">
              最新の主要指標をワンタップで横断チェック。タブ切替とスワイプで6面パネルをシームレスに閲覧。
            </p>
          </div>
          <TopTabs tabs={TAB_ITEMS} activeIndex={activeIndex} onSelect={handleSelect} />
        </header>
        <div className="leaders-content">
          <Slider activeIndex={activeIndex} onSwipe={handleSwipe}>
            {TAB_ITEMS.map((tab, index) => (
              <section
                key={tab.id}
                id={tab.panelId}
                role="tabpanel"
                aria-labelledby={tab.id}
                aria-hidden={activeIndex !== index}
                className="leaders-panel"
              >
                {tab.type === "leaders" ? (
                  <LeadersPanel title={tab.title} sub={tab.subtitle} config={tab.config} />
                ) : (
                  <StandingsPanel title={tab.title} sub={tab.subtitle} rows={tab.rows} />
                )}
              </section>
            ))}
          </Slider>
          <MobilePreviewToggle />
        </div>
      </div>
      <style jsx global>{`
        :root {
          color-scheme: dark;
        }
        .leaders-page {
          background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
          min-height: 100vh;
          padding-bottom: 4rem;
        }
        .leaders-shell {
          max-width: 1440px;
          margin: 0 auto;
        }
        .leaders-header {
          position: sticky;
          top: 0;
          z-index: 30;
          padding: 2rem 2.5rem 1.75rem;
          background: linear-gradient(135deg, rgba(0, 0, 0, 0.92) 0%, rgba(17, 17, 17, 0.85) 100%);
          border-bottom: 1px solid #333333;
          backdrop-filter: blur(18px);
        }
        .leaders-hero {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }
        .leaders-chip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.35rem 0.75rem;
          border: 1px solid rgba(255, 255, 68, 0.7);
          background: rgba(255, 255, 68, 0.1);
          color: #ffff44;
          font-size: 0.75rem;
          letter-spacing: 0.18em;
          font-weight: 900;
        }
        .leaders-title {
          font-size: clamp(1.8rem, 1.4rem + 1vw, 2.6rem);
          font-weight: 900;
          letter-spacing: 0.12em;
          color: #ffffff;
          text-transform: uppercase;
          line-height: 1.25;
        }
        .leaders-subcopy {
          color: #bdbdbd;
          font-size: 0.9rem;
          letter-spacing: 0.08em;
          max-width: 680px;
        }
        .leaders-content {
          padding: 0 2.5rem;
        }
        .leaders-tablist {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.75rem;
        }
        .leaders-tab {
          border: 1px solid #333333;
          background: rgba(255, 255, 255, 0.06);
          color: #bdbdbd;
          font-weight: 900;
          text-align: center;
          padding: 0.75rem 1rem;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
          min-height: 48px;
        }
        .leaders-tab:hover,
        .leaders-tab:focus-visible {
          border-color: #ffff44;
          color: #ffff44;
          outline: none;
        }
        .leaders-tab[aria-selected="true"] {
          background: #ffff44;
          color: #000000;
          border-color: #ffff44;
          box-shadow: 0 0 24px rgba(255, 255, 68, 0.45);
        }
        .leaders-slider {
          overflow: hidden;
          position: relative;
          margin-top: 2.5rem;
        }
        .leaders-slider-track {
          display: flex;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
          width: 100%;
          touch-action: pan-y;
        }
        .leaders-slide {
          flex: 0 0 100%;
          padding: 3rem 0 0;
        }
        .leaders-panel {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }
        .leaders-panel-inner {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
        .panel-header {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .panel-header-main {
          display: inline-flex;
          align-items: center;
          gap: 1rem;
        }
        .panel-header-line {
          width: 6px;
          height: 40px;
          background: #ffff44;
        }
        .panel-header-title {
          color: #ffffff;
          font-size: clamp(1.6rem, 1.3rem + 0.7vw, 2.3rem);
          font-weight: 900;
          letter-spacing: 0.16em;
        }
        .panel-header-sub {
          color: #bdbdbd;
          font-size: 0.85rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }
        .leaders-top3-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.75rem;
        }
        .leaders-top3-card {
          border: 1px solid #555555;
          background: rgba(0, 0, 0, 0.6);
          box-shadow: 0 18px 46px rgba(0, 0, 0, 0.6);
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .leaders-top3-card-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
        }
        .leaders-top3-badge {
          background: #ffff44;
          color: #000000;
          padding: 0.25rem 0.75rem;
          font-size: 1.25rem;
          letter-spacing: 0.2em;
        }
        .leaders-top3-metric {
          color: #ffff44;
          font-size: 1rem;
          font-weight: 900;
          letter-spacing: 0.22em;
        }
        .leaders-top3-body {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .leader-row {
          display: grid;
          grid-template-columns: auto 6px 1fr auto;
          align-items: center;
          gap: 1rem;
          padding: 0.5rem 0;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .leader-row:first-of-type {
          border-top: none;
        }
        .leader-rank {
          font-size: 1.8rem;
          letter-spacing: 0.12em;
        }
        .leader-rank.rank-1 {
          color: #ffff44;
        }
        .leader-rank.rank-2 {
          color: #e0e0e0;
        }
        .leader-rank.rank-3 {
          color: #9a9a9a;
        }
        .team-strip {
          display: inline-block;
          width: 6px;
          height: 32px;
          background: #555555;
        }
        .leader-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }
        .leader-name {
          color: #ffffff;
          font-weight: 900;
          font-size: 1rem;
          letter-spacing: 0.08em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .leader-team {
          color: #bdbdbd;
          font-size: 0.75rem;
          letter-spacing: 0.18em;
        }
        .leader-value {
          font-size: 1.9rem;
          letter-spacing: 0.1em;
          color: #ffffff;
        }
        .leaders-mini-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 1.25rem;
        }
        .leaders-mini-card {
          border: 1px solid #444444;
          background: rgba(10, 10, 10, 0.75);
          padding: 1.1rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          box-shadow: 0 14px 30px rgba(0, 0, 0, 0.55);
        }
        .leaders-mini-card-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .leaders-mini-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #ffff44;
          color: #000000;
          font-size: 1.1rem;
          padding: 0.1rem 0.65rem;
          letter-spacing: 0.2em;
        }
        .leaders-mini-metric {
          color: #ffff44;
          font-weight: 900;
          letter-spacing: 0.2em;
          font-size: 0.85rem;
        }
        .leaders-mini-body {
          display: grid;
          grid-template-columns: 6px 1fr auto;
          gap: 0.9rem;
          align-items: center;
        }
        .leaders-mini-info {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          min-width: 0;
        }
        .leaders-mini-info .leader-name {
          font-size: 0.95rem;
        }
        .leaders-mini-info .leader-team {
          font-size: 0.7rem;
        }
        .leaders-empty {
          color: #bdbdbd;
          font-size: 0.8rem;
          letter-spacing: 0.1em;
          text-align: center;
        }
        .leaders-standings {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .leaders-table-wrapper {
          overflow-x: auto;
          border: 1px solid #333333;
          background: rgba(0, 0, 0, 0.45);
        }
        .leaders-table {
          width: 100%;
          min-width: 1900px;
          border-collapse: collapse;
        }
        .leaders-table th,
        .leaders-table td {
          border-right: 1px solid #333333;
          border-top: 1px solid #333333;
          padding: 0.75rem 1rem;
          text-align: center;
        }
        .leaders-table th:last-child,
        .leaders-table td:last-child {
          border-right: none;
        }
        .leaders-table thead th {
          background: #ffff44;
          color: #000000;
          font-weight: 900;
          font-size: 0.9rem;
          letter-spacing: 0.14em;
        }
        .leaders-table tbody tr:nth-of-type(odd) {
          background: rgba(255, 255, 255, 0.05);
        }
        .leaders-table tbody tr:nth-of-type(even) {
          background: rgba(0, 0, 0, 0.2);
        }
        .leaders-table .sticky-col {
          position: sticky;
          background: linear-gradient(135deg, #0f0f0f 0%, #070707 100%);
          z-index: 12;
        }
        .leaders-table thead .sticky-col {
          z-index: 14;
        }
        .leaders-table .sticky-index {
          left: 0;
          width: 72px;
          min-width: 72px;
        }
        .leaders-table .sticky-team {
          left: 72px;
          width: 220px;
          min-width: 220px;
          text-align: left;
        }
        .leaders-table .team-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #ffffff;
          font-weight: 900;
          letter-spacing: 0.05em;
          justify-content: flex-start;
          text-align: left;
        }
        .leaders-table .team-cell .team-strip {
          height: 18px;
        }
        .leaders-mobile-toggle {
          margin: 3rem 0 2rem;
          display: flex;
          justify-content: center;
        }
        .leaders-mobile-toggle button {
          border: 1px solid #ffff44;
          background: rgba(255, 255, 68, 0.08);
          color: #ffff44;
          font-weight: 900;
          letter-spacing: 0.18em;
          padding: 0.8rem 2.5rem;
          text-transform: uppercase;
          transition: background 0.3s ease, color 0.3s ease;
        }
        .leaders-mobile-toggle button:hover,
        .leaders-mobile-toggle button:focus-visible {
          background: #ffff44;
          color: #000000;
          outline: none;
        }
        .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
        .team-H {
          background: #ffde00;
        }
        .team-G {
          background: #ff6600;
        }
        .team-DB {
          background: #0067c0;
        }
        .team-C {
          background: #d60718;
        }
        .team-D {
          background: #004ea2;
        }
        .team-S {
          background: #2bbb3f;
        }
        .team-Bs {
          background: #b79e51;
        }
        .team-M {
          background: #222222;
        }
        .team-F {
          background: #0077c8;
        }
        .team-E {
          background: #7a0019;
        }
        .team-L {
          background: #004098;
        }
        .team-Hs {
          background: #ffdb00;
        }
        @media (max-width: 1200px) {
          .leaders-top3-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 1024px) {
          .leaders-content {
            padding: 0 1.75rem;
          }
          .leaders-tablist {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 960px) {
          .leaders-mini-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 640px) {
          .leaders-header {
            padding: 1.5rem 1.25rem;
          }
          .leaders-content {
            padding: 0 1.25rem;
          }
          .leaders-tablist {
            grid-template-columns: 1fr;
          }
          .leaders-top3-grid {
            grid-template-columns: 1fr;
          }
          .leaders-mini-grid {
            grid-template-columns: 1fr;
          }
          .leaders-slide {
            padding-top: 2rem;
          }
          .leaders-panel {
            gap: 2rem;
          }
        }
        @media (max-width: 520px) {
          .leaders-title {
            letter-spacing: 0.08em;
          }
          .leaders-tab {
            letter-spacing: 0.1em;
            font-size: 0.8rem;
          }
          .leaders-mini-metric {
            letter-spacing: 0.14em;
          }
          .leaders-table thead th {
            font-size: 0.75rem;
          }
          .leaders-table th,
          .leaders-table td {
            padding: 0.6rem 0.65rem;
            font-size: 0.8rem;
          }
        }
        body.force-mobile {
          background: #000000;
        }
        body.force-mobile .leaders-shell {
          max-width: 390px;
        }
        body.force-mobile .leaders-header {
          left: 0;
          right: 0;
          padding: 1.25rem 1rem 1rem;
        }
        body.force-mobile .leaders-content {
          padding: 0 1rem;
        }
        body.force-mobile .leaders-tablist {
          grid-template-columns: 1fr;
        }
        body.force-mobile .leaders-slide {
          padding-top: 1.75rem;
        }
        body.force-mobile .leaders-panel {
          gap: 1.75rem;
        }
        body.force-mobile .leaders-table thead th,
        body.force-mobile .leaders-table td {
          font-size: 0.7rem;
          padding: 0.45rem 0.5rem;
        }
      `}</style>
    </main>
  );
}
type TopTabsProps = {
  tabs: readonly TabItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
};

function TopTabs({ tabs, activeIndex, onSelect }: TopTabsProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    buttonRefs.current[activeIndex]?.focus({ preventScroll: true });
  }, [activeIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + delta + tabs.length) % tabs.length;
      onSelect(nextIndex);
    }
    if (event.key === "Home") {
      event.preventDefault();
      onSelect(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      onSelect(tabs.length - 1);
    }
  };

  return (
    <div className="leaders-tablist" role="tablist" aria-label="リーグ別リーダーと順位表">
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          id={tab.id}
          ref={(element) => (buttonRefs.current[index] = element)}
          type="button"
          role="tab"
          aria-selected={index === activeIndex}
          aria-controls={tab.panelId}
          tabIndex={index === activeIndex ? 0 : -1}
          className="leaders-tab"
          onClick={() => onSelect(index)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
type SliderProps = {
  activeIndex: number;
  onSwipe: (direction: "prev" | "next") => void;
  children: ReactNode;
};

function Slider({ activeIndex, onSwipe, children }: SliderProps) {
  const slides = Children.toArray(children);
  const touchStart = useRef<number | null>(null);
  const touchDelta = useRef<number>(0);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStart.current = event.touches[0].clientX;
    touchDelta.current = 0;
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStart.current === null) {
      return;
    }
    touchDelta.current = event.touches[0].clientX - touchStart.current;
  };

  const handleTouchEnd = () => {
    if (touchStart.current === null) {
      return;
    }
    if (touchDelta.current > 50) {
      onSwipe("prev");
    } else if (touchDelta.current < -50) {
      onSwipe("next");
    }
    touchStart.current = null;
    touchDelta.current = 0;
  };

  return (
    <div className="leaders-slider" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      <div className="leaders-slider-track" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
        {slides.map((slide, index) => (
          <div key={index} className="leaders-slide">
            {slide}
          </div>
        ))}
      </div>
    </div>
  );
}
type PanelHeaderProps = {
  title: string;
  sub?: string;
};

function PanelHeader({ title, sub }: PanelHeaderProps) {
  return (
    <div className="panel-header">
      <div className="panel-header-main">
        <span className="panel-header-line" aria-hidden />
        <h2 className="panel-header-title">{title}</h2>
      </div>
      {sub ? <p className="panel-header-sub">{sub}</p> : null}
    </div>
  );
}

type LeadersPanelProps = {
  title: string;
  sub?: string;
  config: LeadersConfig;
};

function LeadersPanel({ title, sub, config }: LeadersPanelProps) {
  return (
    <div className="leaders-panel-inner">
      <PanelHeader title={title} sub={sub} />
      <div className="leaders-top3-grid">
        {config.top3Metrics.map((metric) => (
          <Top3Card key={metric} metric={metric} rows={config.leaders[metric] ?? []} />
        ))}
      </div>
      <div className="leaders-mini-grid">
        {config.miniMetrics.map((metric) => (
          <MiniCard key={metric} metric={metric} item={(config.leaders[metric] ?? [])[0]} />
        ))}
      </div>
    </div>
  );
}
type Top3CardProps = {
  metric: string;
  rows: LeaderRow[];
};

function Top3Card({ metric, rows }: Top3CardProps) {
  return (
    <article className="leaders-top3-card">
      <header className="leaders-top3-card-header">
        <span className={`leaders-top3-badge ${bebas.className}`}>TOP3</span>
        <span className="leaders-top3-metric">{metric}</span>
      </header>
      <div className="leaders-top3-body">
        {rows.length > 0 ? (
          rows.map((row) => <LeaderRowItem key={row.rank} row={row} />)
        ) : (
          <p className="leaders-empty">データなし</p>
        )}
      </div>
    </article>
  );
}

function LeaderRowItem({ row }: { row: LeaderRow }) {
  return (
    <div className="leader-row">
      <span className={`leader-rank ${bebas.className} rank-${row.rank}`}>{row.rank}位</span>
      <span className={`team-strip ${row.team}`} aria-hidden />
      <div className="leader-info">
        <span className="leader-name">{row.name}</span>
        <span className="leader-team">{row.teamName}</span>
      </div>
      <span className={`leader-value ${bebas.className} tabular-nums`}>{row.value}</span>
    </div>
  );
}
type MiniCardProps = {
  metric: string;
  item?: LeaderRow;
};

function MiniCard({ metric, item }: MiniCardProps) {
  return (
    <article className="leaders-mini-card">
      <header className="leaders-mini-card-header">
        <span className={`leaders-mini-badge ${bebas.className}`}>1位</span>
        <span className="leaders-mini-metric">{metric}</span>
      </header>
      {item ? (
        <div className="leaders-mini-body">
          <span className={`team-strip ${item.team}`} aria-hidden />
          <div className="leaders-mini-info">
            <span className="leader-name">{item.name}</span>
            <span className="leader-team">{item.teamName}</span>
          </div>
          <span className={`leader-value ${bebas.className} tabular-nums`}>{item.value}</span>
        </div>
      ) : (
        <p className="leaders-empty">データなし</p>
      )}
    </article>
  );
}
type StandingsPanelProps = {
  title: string;
  sub?: string;
  rows: StandingRow[];
};

function StandingsPanel({ title, sub, rows }: StandingsPanelProps) {
  return (
    <div className="leaders-standings">
      <PanelHeader title={title} sub={sub} />
      <div className="leaders-table-wrapper">
        <table className="leaders-table">
          <thead>
            <tr>
              <th scope="col" className="sticky-col sticky-index tabular-nums">
                順位
              </th>
              <th scope="col" className="sticky-col sticky-team">
                チーム
              </th>
              {STANDINGS_COLUMNS.map((column) => (
                <th key={column.key} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.abbr}>
                <td className="sticky-col sticky-index tabular-nums">{row.pos}</td>
                <td className="sticky-col sticky-team">
                  <div className="team-cell">
                    <span className={`team-strip ${row.abbr}`} aria-hidden />
                    <span>{row.name}</span>
                  </div>
                </td>
                {STANDINGS_COLUMNS.map((column) => {
                  const value = row[column.key];
                  return (
                    <td key={column.key} className="tabular-nums">
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function MobilePreviewToggle() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const hasForceMobile = document.body.classList.contains("force-mobile");
    if (hasForceMobile) {
      setEnabled(true);
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle("force-mobile", enabled);
    return () => {
      document.body.classList.remove("force-mobile");
    };
  }, [enabled]);

  return (
    <div className="leaders-mobile-toggle">
      <button type="button" onClick={() => setEnabled((prev) => !prev)}>
        スマホ表示：{enabled ? "ON" : "OFF"}
      </button>
    </div>
  );
}
