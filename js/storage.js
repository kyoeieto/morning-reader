/* =========================================================
   js/storage.js — データ保存・読み込み・サンプルデータ管理
   将来クラウド同期(Supabase/Firebase)に差し替える際もここを中心に拡張
   ========================================================= */
(function (global) {
  const MR = (global.MorningReader = global.MorningReader || {});
  const STORAGE_KEY = "morning_reader_v1";

  const DEFAULT_SAMPLE_MARKDOWN = `# 毎朝のAIニュース & 英語フレーズ（サンプル）

> この記事は初回起動用のサンプルです。ブラウザ幅を変えたり、上の「自動 / 1列 / 2列」を切り替えると、折りたたみスマホの開閉のように自動でページが組み直されます。テキストを選択するとハイライトや用語メモ保存も試せます。

## 1. 今日のAIトップニュース：エージェント開発が「1人チーム」時代へ

最近のAI開発ツールでは、単なるコード補完だけでなく、設計・実装・テストまでを一貫して伴走してくれるワークフローが主流になりつつあります。

特に注目されているのが **小さく作ってすぐ試す（Rapid Prototyping）** アプローチです。最初から完璧な構成を目指すのではなく、まずは1ファイルで動くプロトタイプを作り、手触りを確かめてからモジュール分割やクラウド同期へ広げる手法が、個人開発でも高い成果を出しています。

- **ステップ1**：1ファイルで動く最小プロトタイプを触る
- **ステップ2**：役割ごとにファイルを分割して保守しやすくする
- **ステップ3**：必要に応じてJSONバックアップ、PWA化、クラウド同期を追加する

---

## 2. 押さえておきたいAIキーワード

### Context Window（コンテキストウィンドウ）
モデルが一度に記憶・処理できる情報量の上限のこと。長文ニュースをそのまま渡して要約・翻訳させるときに重要になります。

### Progressive Web App（PWA）
Webアプリをスマホのホーム画面に追加し、アプリのようにフルスクリーンで起動できる仕組みです。ただし、**アプリ化（PWA）** と **端末間同期（クラウドDBなど）** は別の仕組みである点に注意しましょう。

---

## 3. 今日の英語学習フレーズ（3選）

### 1) hit the ground running
> **意味**：最初から勢いよくスタートを切る、すぐに軌道に乗る
> **例文**：With this modular setup, we can hit the ground running tomorrow morning.

### 2) break it down into smaller steps
> **意味**：それをより小さなステップに分解する
> **例文**：Let's break it down into smaller steps so it's easy to follow.

### 3) keep track of ~
> **意味**：〜を把握し続ける、記録して追いかける
> **例文**：I built a personal workspace to keep track of AI news and English phrases.

---

## 4. 使い方のヒント

1. 気に入った英語フレーズを選択し、**「🖍 ハイライト」** や **「📝 用語メモへ保存」** を押してみてください。
2. すでに付けた黄色いハイライトをクリックすると、解除することもできます。
3. 上の **「＋ 記事追加」** タブから、ClaudeやChatGPTで作った今朝のニュースを貼り付けてみましょう！`;

  function createInitialState() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      articles: [
        {
          id: "sample-1",
          title: "毎朝のAIニュース & 英語フレーズ（サンプル）",
          createdAt: today,
          markdown: DEFAULT_SAMPLE_MARKDOWN,
          highlights: ["hit the ground running", "break it down into smaller steps"],
          progress: 0
        }
      ],
      currentArticleId: "sample-1",
      notes: [
        {
          id: "note-1",
          term: "hit the ground running",
          category: "英語フレーズ",
          meaning: "最初から勢いよくスタートを切る、すぐに軌道に乗る",
          sourceTitle: "サンプル記事",
          createdAt: today
        },
        {
          id: "note-2",
          term: "PWA と 端末間同期の違い",
          category: "AI用語",
          meaning: "PWAはホーム画面アプリ化。端末間同期はJSON共有やSupabase/Firebaseなど別の仕組みが必要。",
          sourceTitle: "引き継ぎメモ",
          createdAt: today
        }
      ],
      todos: [
        {
          id: "todo-1",
          title: "Claude/ChatGPTで作った記事を「＋ 記事追加」から貼り付けてみる",
          due: today,
          done: false
        },
        {
          id: "todo-2",
          title: "今日の英語フレーズを1つ声に出して復習する",
          due: today,
          done: false
        }
      ],
      customGuides: [],
      customLogos: [],
      settings: {
        theme: "sepia",      // sepia | light | dark
        layoutMode: "auto",  // auto | 1 | 2 | scroll
        fontSize: 16,
        serif: false
      }
    };
  }

  MR.Storage = {
    DEFAULT_SAMPLE_MARKDOWN,
    createInitialState,

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createInitialState();
        const parsed = JSON.parse(raw);
        const base = createInitialState();
        return {
          ...base,
          ...parsed,
          settings: { ...base.settings, ...(parsed.settings || {}) }
        };
      } catch (err) {
        console.warn("Storage load failed:", err);
        return createInitialState();
      }
    },

    save(state) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        console.warn("Storage save failed:", err);
      }
    },

    clear() {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        console.warn("Storage clear failed:", err);
      }
    },

    // 次のステップ（JSONバックアップ・端末間移行）用の土台
    exportJson(state) {
      return JSON.stringify(
        { exportedAt: new Date().toISOString(), version: 1, data: state },
        null,
        2
      );
    },

    parseImportJson(jsonText) {
      const parsed = JSON.parse(jsonText);
      const data = parsed.data || parsed;
      if (!Array.isArray(data.articles) || !Array.isArray(data.notes) || !Array.isArray(data.todos)) {
        throw new Error("Morning Reader のバックアップJSON形式ではありません");
      }
      const base = createInitialState();
      return {
        ...base,
        ...data,
        settings: { ...base.settings, ...(data.settings || {}) }
      };
    }
  };
})(window);
