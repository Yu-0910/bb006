V0用プロンプト（そのまま貼り付けOK）

目的
NPBの「セ/パ 打撃・投球リーダー＆順位表」を、トップバーのタブ → 横スライド切替で見せる1ページUIを生成。フォントは Noto Sans JP 900 と Bebas Neue を使い、濃いダーク背景＋黄色アクセント。カードは角丸なし・太字・数値は等幅風（tabular）で強調。

全体レイアウト

上部に固定（sticky）トップバー＋6つのタブ：

セ打撃成績 2) セ投球成績 3) パ打撃成績 4) パ投球成績 5) セ順位表 6) パ順位表

本文は横スライダー（6面のパネル）。タブクリックでスライダーをtranslateXする。スマホはスワイプでも切替可能。

画面下に「スマホ表示：ON/OFF」擬似プレビューボタン（bodyにクラスを付けて狭幅プレビューに切替）。

色・タイポ・トークン

背景：#000〜#1a1a1a の斜めグラデ

アクセント：#ffff44（タブのアクティブ、メトリックバッジ、表ヘッダ）

文字：#fff、サブテキスト #bdbdbd

ボーダー：#333 / カード枠 #555

フォント：Noto Sans JP（weight 900）、Bebas Neue（数字/バッジ）

角丸はなし（0）。影は控えめのダークシャドウ。

パネル（共通）

タイトル（左にアクセントの太線）、サブテキスト（灰色小さめ）

余白はデスクトップゆったり、モバイルは詰める（後述のレスポンシブ）

パネル1〜4：リーダーUI（打者/投手）

上段：TOP3カードを3列（<=1200pxで2列、<=640pxで1列）

カードヘッダ：TOP3バッジ（Bebas Neue）＋指標名（黄色）

本体：1位〜3位の行（順位バッジ、チーム色縦帯、選手名、数値）

下段：ミニカードグリッド（4列→2列→1列）

各ミニカードは「1位」バッジ＋指標名＋（チーム色縦帯、選手名、数値）

パネル5〜6：順位表（スタンディング）

横スクロール可能な幅広テーブル（最小幅 ~1900px）

先頭2列（順位・チーム名）はsticky列で固定

ヘッダは黄色地に黒文字、本文は縞々背景

指標列は以下の順：
得点 / OPS / 打率 / 本塁打 / 出塁率 / 長打率 / IsoD / IsoP / BB％ / K％ / BB－K％ / 失点 / 防御率 / 完投 / BB％(投) / K％(投) / K－BB％(投)

インタラクション

タブクリック：対応パネルへスライド、アクティブ状態切替

スワイプ（touch）：閾値50pxで前後パネルへ

プレビューボタン：body に force-mobile を付与/除去（390px相当の狭幅に）

アクセシビリティ：タブはボタン要素、aria-selectedやaria-controlsを付与。左右矢印キーでパネル移動できると尚良。

チーム色タグ

左側に6pxの縦帯（例：team-H=阪神 #ffde00、team-G=巨人 #ff6600、team-DB=#0067c0、team-C=#d60718、team-D=#004ea2、team-S=#2bbb3f、team-Bs=#b79e51、team-M=#222、team-F=#0077c8、team-E=#7a0019、team-L=#004098、team-Hs=#ffdb00）

データ契約（型）

リーダー用（例：打者）

type LeaderRow = { rank: 1|2|3; name: string; team: string; teamName: string; value: string|number };
type LeadersConfig = {
  top3Metrics: string[];   // 例: ["OPS", "打率", "本塁打"]
  miniMetrics: string[];   // 例: ["出塁率","長打率","打点","安打","盗塁"]
  leaders: Record<string, LeaderRow[]>; // 指標名 → 配列
};


順位表

type StandingRow = {
  pos:number; name:string; abbr:string; w:number; l:number; pct:number;
  runs:number; ops:string; avg:string; hr:number; obp:string; slg:string;
  isod:string; isop:string; bb_rate_hit:string; k_rate_hit:string; bb_k_diff_hit:string;
  runs_allowed:number; era:string; cg:number; bb_rate_pitch:string; k_rate_pitch:string; k_bb_diff_pitch:string;
};


画面初期化時に renderLeaders('batter-leaders-cl', data.battersCL) のように4面分、renderStandings('standings-cl', data.standings.cl) のように2面分を描画。

レスポンシブ要件（重要）

≤1200px：TOP3は2列

≤640px：TOP3は1列

≤960px / ≤560px：ミニカードは2列→1列

≤480px：全体のフォント・パディング縮小、テーブルのセルも小さく

force-mobile 時は固定幅~390pxでプレビュー（中央寄せ）

実装スタック

Next.js + TypeScript + TailwindでOK（ただし生成結果が生HTML/CSS/JSでも可）

フォントはGoogle Fonts読込

スワイプは簡易実装でOK（touchstart/move/end）

角丸は0、枠線＆陰影は控えめ

自動テスト（任意）：パネル数6、描画ターゲット存在チェックの簡易ログ

UIコンポーネント分割（希望）

<TopTabs />（ボタン配列, active制御, キー操作対応）

<Slider />（子を横並び, translateXで移動, スワイプ）

<LeadersPanel title sub config />（TOP3カード＋ミニカード）

<Top3Card metric rows /> / <LeaderRow />

<MiniCard metric item />

<StandingsPanel title rows />（sticky列テーブル）

<MobilePreviewToggle />

ダミーデータ（初期）

例として、各パネルに3件のトップ3、ミニは1位のみ、順位表は6行程度でOK（後でJSON差替）

仕上がりの見た目

濃いダーク背景で黄アクセントが映えるスポーツTV的UI

数字はBebas Neueで大きく、桁が揃って見える

タブはグリッドレイアウトで詰めて並べる（3列→2列→1列）

テーブルは先頭2列が固定で横に長い指標も快適に閲覧

このページの細かい説明（仕様の意図・読み方）

トップバーのタブ（sticky）
画面上部に常時表示。6つのモードをワンタップで切替。アクティブタブは黄色反転。グリッド配置で幅が狭い環境では2列→1列に自動再配置。
→ 意図：モバイルでも迷わず、求める指標へすぐ移動できるUI。

横スライダー本体
中身は6つのsection.panel。transform: translateX(-N00%)で切替。タブとスワイプの両方でインデックス制御。
→ 意図：1ページ完結で高速にモード切替。SPA的な体感。

リーダー・カード（打者/投手）

TOP3カード：視線が集まる3つの主要指標（打者＝OPS/打率/本塁打、投手＝最多勝/防御率/セーブ）をカードで横展開。1位〜3位の行パーツは順位バッジ・チーム色帯・選手名・数値で構成。

ミニカード：その他の重要指標（例：出塁率/長打率/打点/安打/盗塁 等）は1位のみを小ぶりカードで一覧化。
→ 意図：「まずTOP3で状況を掴む → 詳細はミニでドリルダウン」。視認性を最優先に、情報密度を段階化。

チーム色の縦帯
カード行の左に6pxのチームカラーバー。テキストなしでもチームが瞬時に識別できる。
→ 意図：スポーツ放送的なカラー言語で読みやすく。

順位表（sticky列＋横スクロール）

先頭2列（順位/チーム）をstickyにして、横スクロール中も文脈を見失わない。

右側へ「打撃・投球の派生指標」を多数並べ、チーム像を一望できる。
→ 意図：E2Eで“強み/弱み”を俯瞰。PCはワイドに、スマホはスクロールで。

レスポンシブと“スマホ表示”トグル

ブレイクポイントで列数/フォント/パディングを最適化。

“スマホ表示：ON/OFF”は開発者プレビュー用。force-mobileで390px幅に擬似固定。
→ 意図：実機レスポンスを即確認しつつ、デザイン破綻を防止。

タイポグラフィ

太字主体（Noto Sans JP 900）で見出しの圧を出しつつ、数字はBebas Neueでスポーツ掲示板/中継っぽさを再現。

数値はfont-variant-numeric: tabular-nums（または等幅数字）で桁ズレ防止。
→ 意図：数字が主役。速読性と比較性を最大化。

アクセシビリティ

タブはボタン＋aria-selected/aria-controlsを付与、キーボード操作（←→）に反応。

コントラストは高め（黄×黒）。タップ領域（min-height 42px）を確保。
→ 意図：情報密度を上げつつ操作性を損なわない。

データ契約の分離

「UIスケルトン」と「DATA」を明確分離。ダミーデータで即表示でき、あとからCSV/JSON差し替えが容易。
→ 運用：パネルごとにAPI/CSV → JSON変換して leaders / standings に流し込むだけ。

拡張の余地

指標の増減は top3Metrics / miniMetrics の配列差替で柔軟に対応。

チームカラーは .team-XX のクラス追加で拡張。

スライド枚数を増やす場合も、タブ＋パネルの配列を増やすだけ。

この説明とプロンプトを使えば、V0に「見た目と振る舞い」をかなり忠実に生成させられます。実データ連携は、後から LeadersPanel と StandingsPanel に props で渡す方針にしておくと、Next.jsのfetchやビルド時生成にも載せやすいです。
