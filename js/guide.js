/* =========================================================
   js/guide.js — 有能な通訳ガイドのユニーク英会話 & 日英対訳まとめ
   - 外国人観光客の定番の疑問に対する、知性とユーモアあふれる回答集
   - 既存の記事・ガイド・用語メモから日英対訳ペアを自動抽出
   - ブラウザ内蔵の英語音声読み上げ（Web Speech API）
   ========================================================= */
(function (global) {
  const MR = (global.MorningReader = global.MorningReader || {});

  const DEFAULT_GUIDE_ITEMS = [
    {
      id: "guide-trains",
      tag: "交通・時間",
      questionEn: "Why are Japanese trains always ridiculously on time?",
      questionJa: "日本の電車って、なんで信じられないくらい時間通りなの？",
      answerEn:
        "Because in Japan, being one minute late isn't just a delay—it's a plot twist nobody asked for! Seriously though, we treat time like a shared promise. When a train arrives on the dot, thousands of people can keep their own promises without sprinting through the station like action-movie heroes.",
      answerJa:
        "日本では1分の遅れが単なる遅延じゃなくて『誰も頼んでいない予想外の展開』になるからです！というのは冗談半分ですが、私たちは時間を『みんなの共有の約束』だと考えています。電車がぴったり着くおかげで、何千人もの人がアクション映画の主人公みたいに駅を全力疾走しなくて済むんですよ。",
      phrases: [
        { en: "a plot twist nobody asked for", ja: "誰も頼んでいない予想外の展開（ユーモア表現）" },
        { en: "arrive on the dot", ja: "時間ぴったりに到着する" },
        { en: "treat time like a shared promise", ja: "時間をみんなの共有の約束として扱う" }
      ],
      tip: "最初に軽いジョークで笑いを取ってから、「Seriously though,（真面目な話をすると）」で本質を語ると、有能な通訳ガイドらしいリズムになります。"
    },
    {
      id: "guide-trash",
      tag: "街・マナー",
      questionEn: "Where are all the trash cans? How are the streets still spotless?",
      questionJa: "ゴミ箱はどこにあるの？それなのにどうして街がこんなにピカピカなの？",
      answerEn:
        "Welcome to Japan's favorite magic trick: the invisible trash can! Most locals simply carry a tiny plastic bag or tuck their wrapper into their pocket until they get home. We grow up cleaning our own school classrooms every day, so keeping the street clean feels less like a rule and more like muscle memory.",
      answerJa:
        "日本お得意のマジック『見えないゴミ箱』へようこそ！地元の人の多くは小さな袋を持ち歩くか、家に帰るまで包み紙をポケットにしまっておくんです。子どもの頃から毎日自分たちで学校の教室を掃除して育つので、街をきれいに保つのは『ルール』というより『体が覚えている習慣』に近いんですよ。",
      phrases: [
        { en: "spotless", ja: "一点の汚れもない、ピカピカの" },
        { en: "tuck A into one's pocket", ja: "Aをポケットにそっとしまう" },
        { en: "feel less like a rule and more like muscle memory", ja: "ルールというより体が覚えた習慣のように感じる" }
      ],
      tip: "「less like A and more like B（AというよりむしろB）」は、日本文化のニュアンスを英語でスマートに説明できる超万能フレーズです。"
    },
    {
      id: "guide-shrine-temple",
      tag: "文化・宗教",
      questionEn: "I keep mixing up shrines and temples. What's the easiest way to tell them apart?",
      questionJa: "神社とお寺をいつも混同しちゃうんです。一番簡単な見分け方は？",
      answerEn:
        "Think of it this way: if you see a big red gate—a torii—you're at a Shinto shrine, which is basically Japan's celebration headquarters for birth, New Year's, and good luck. If you smell incense and see statues of Buddha, that's a Buddhist temple, our quiet space for reflection. Most Japanese happily visit both—we like to keep all our spiritual options open!",
      answerJa:
        "こう考えてみてください。大きな鳥居があれば神道の『神社』で、誕生やお正月、幸運を祈る『お祝いの総本山』です。お香の香りがして仏像があれば仏教の『お寺』で、心を静めて見つめ直す場所。ほとんどの日本人は両方とも気軽に行きますよ——スピリチュアルな選択肢は全部開いておきたいんです！",
      phrases: [
        { en: "tell A and B apart", ja: "AとBを見分ける" },
        { en: "Think of it this way:", ja: "こう考えてみてください：" },
        { en: "keep all our options open", ja: "あらゆる選択肢を残しておく（ユーモアを込めた締め）" }
      ],
      tip: "難しい宗教史を並べる前に「Think of it this way:」で視覚的な見分け方（鳥居 vs お香・仏像）を提示すると一瞬で伝わります。"
    },
    {
      id: "guide-tipping",
      tag: "マナー・食事",
      questionEn: "Should I leave a tip at restaurants? I feel guilty just walking out!",
      questionJa: "レストランでチップは置いた方がいい？そのまま出るのがなんだか罪悪感があって！",
      answerEn:
        "Please save your guilt—and your cash! In Japan, great service isn't an optional upgrade you pay extra for; it's already baked into the price and the staff's pride. If you leave coins on the table, the waiter might actually chase you down the block thinking you forgot your change. A warm 'Gochisousama'—thank you for the meal—is the best tip you can give.",
      answerJa:
        "罪悪感も現金もしまっておいてください！日本では素晴らしいサービスは追加料金のオプションではなく、最初から価格とスタッフの誇りに織り込まれているんです。テーブルに小銭を置くと、お釣りを忘れたと思って店員さんが角まで追いかけてくるかもしれませんよ。心のこもった『ごちそうさま』が最高のチップです。",
      phrases: [
        { en: "It's already baked into the price.", ja: "それはすでに価格に織り込まれています。" },
        { en: "chase someone down the block", ja: "角まで（通りを）追いかけていく" },
        { en: "an optional upgrade", ja: "追加料金のオプション" }
      ],
      tip: "「chase you down the block」のような具体的な情景描写を入れると、観光客がクスッと笑って一気に印象に残ります。"
    },
    {
      id: "guide-ramen",
      tag: "グルメ",
      questionEn: "Is it really okay to slurp my ramen loudly? My mom would be horrified.",
      questionJa: "ラーメンを本当に音を立ててすすっていいの？うちの母が見たら卒倒しそう。",
      answerEn:
        "Tell your mom it's officially for science! Slurping pulls air in with the hot noodles, which cools them down just enough so you don't burn your tongue and unleashes the aroma of the broth all at once. In fact, if you eat ramen in total silence, the chef might secretly wonder if you're mad at the soup!",
      answerJa:
        "お母様には『公式に科学のためだよ』と伝えてください！すすることで熱い麺と一緒に空気を取り込み、舌を火傷しない程度に冷ましつつ、スープの香りを一気に広げられるんです。むしろ完全な無音で食べていると、大将が『スープに怒ってるのかな？』って密かに心配するかもしれませんよ！",
      phrases: [
        { en: "It's officially for science!", ja: "公式に科学のためです！（軽妙な返し）" },
        { en: "unleash the aroma", ja: "香りを一気に解き放つ" },
        { en: "in total silence", ja: "完全な無音で" }
      ],
      tip: "観光客のジョーク（My mom would be horrified）をそのまま拾って「Tell your mom...」で返すのが一流の会話術です。"
    },
    {
      id: "guide-vending",
      tag: "街・日常",
      questionEn: "Why is there a vending machine on practically every single corner?",
      questionJa: "なんで文字通りどこの角にも自動販売機があるの？",
      answerEn:
        "Because they're basically tiny, 24-hour convenience stores that never ask for a day off! They're also a quiet sign of how safe the streets are—nobody's worried someone will walk off with the machine overnight. My favorite part? In winter, the red-labeled buttons serve piping-hot corn soup right into your freezing hands.",
      answerJa:
        "休みを一切要求しない、小さな24時間営業のコンビニみたいなものだからです！それに、街の治安の良さを静かに物語ってもいます——夜のうちに誰かが自販機ごと持ち去る心配がないですからね。私の一番のお気に入り？冬になると赤いラベルのボタンから、かじかんだ手にアツアツのコーンスープが出てくることですよ。",
      phrases: [
        { en: "never ask for a day off", ja: "休みを一度も要求しない" },
        { en: "a quiet sign of ~", ja: "〜を静かに物語るサイン" },
        { en: "piping-hot", ja: "湯気が立つほどアツアツの" }
      ],
      tip: "「My favorite part?」で自分の個人的なお気に入り（冬のコーンスープ等）を添えると、ガイドブックにない温かみが出ます。"
    },
    {
      id: "guide-bowing",
      tag: "マナー・挨拶",
      questionEn: "How low am I supposed to bow? I'm afraid of doing it wrong!",
      questionJa: "どれくらい深くお辞儀すればいいの？間違えるのが怖くて！",
      answerEn:
        "Relax—there's no invisible protractor grading your angle! Think of a bow as a hands-free hug. A casual nod says 'hi' or 'thanks,' a deeper bow shows real gratitude, and if you ever see someone bowing at 90 degrees, they probably dropped their boss's birthday cake. As a visitor, a friendly nod with a smile works 100% of the time.",
      answerJa:
        "安心してください、角度を採点する見えない分度器なんてありませんから！お辞儀は『手を使わないハグ』だと思ってください。軽い会釈は『こんにちは・ありがとう』、深めのお辞儀は心からの感謝。もし90度にお辞儀している人を見たら、たぶん上司の誕生日ケーキを落とした人です。旅行者の方は笑顔で軽く会釈すれば100%完璧ですよ。",
      phrases: [
        { en: "Think of A as a hands-free hug.", ja: "Aは手を使わないハグだと思ってください。" },
        { en: "works 100% of the time", ja: "100%いつでも通用する・うまくいく" },
        { en: "How low am I supposed to ~?", ja: "どれくらい低く〜すべきなの？" }
      ],
      tip: "不安そうな観光客に最初に「Relax—」で安心感を与え、身近な比喩（hands-free hug）でハードルを下げるのがポイントです。"
    },
    {
      id: "guide-onsen-tattoo",
      tag: "温泉・配慮",
      questionEn: "Why do some hot springs ban tattoos? Mine is just a tiny butterfly!",
      questionJa: "どうしてタトゥー禁止の温泉があるの？私のは小さな蝶々なのに！",
      answerEn:
        "I promise nobody thinks your butterfly runs a crime syndicate! Historically, tattoos in Japan were linked to organized crime, and old habits take a while to catch up with modern fashion. The good news is that more onsens are relaxing the rules—and I already know two gorgeous private baths and tattoo-friendly spots nearby, plus waterproof cover stickers if you'd like to try a classic public bath.",
      answerJa:
        "あなたの蝶々が犯罪組織のボスだなんて誰も思っていませんよ、約束します！歴史的に日本ではタトゥーが反社会的勢力と結びつけられていて、古い習慣が現代のファッションに追いつくのに少し時間がかかっているんです。でも嬉しいことに、ルールを緩和する温泉も増えていますし、近くにある素敵な貸切風呂やタトゥーOKの温泉を2つ知っています。昔ながらの大浴場を試したいなら防水カバーシールもありますよ。",
      phrases: [
        { en: "Old habits take a while to catch up with ~.", ja: "古い習慣が〜に追いつくには少し時間がかかる。" },
        { en: "relax the rules", ja: "ルールを緩和する" },
        { en: "The good news is that ~", ja: "嬉しいニュースとしては〜" }
      ],
      tip: "デリケートな話題ほど、最初のユーモアで緊張をほぐし、「The good news is...」で具体的な解決策（貸切風呂・カバーシール）まで出すのが有能ガイドの真骨頂です。"
    }
  ];

  /* ----- テキスト判定ヘルパー（英語 / 日本語） ----- */
  function hasJapanese(str) {
    return /[\u3040-\u30ff\u4e00-\u9faf]/.test(str || "");
  }

  function hasEnglishWords(str) {
    const words = (str || "").match(/[A-Za-z]{2,}/g);
    return Boolean(words && words.length >= 2);
  }

  function stripMarkdown(str) {
    return String(str || "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^#+\s*/, "")
      .replace(/^>\s*/, "")
      .replace(/^[-*•\d.)]+\s*/, "")
      .trim();
  }

  /* ----- 既存記事から日本語・英語の対訳ペアを自動抽出 ----- */
  function extractPairsFromArticle(article) {
    const pairs = [];
    const seen = new Set();
    const addPair = (en, ja) => {
      const cleanEn = stripMarkdown(en);
      const cleanJa = stripMarkdown(ja);
      if (!cleanEn || !cleanJa) return;
      if (!hasEnglishWords(cleanEn) || !hasJapanese(cleanJa)) return;
      const key = `${cleanEn}__${cleanJa}`;
      if (seen.has(key)) return;
      seen.add(key);
      pairs.push({
        en: cleanEn,
        ja: cleanJa,
        sourceType: "article",
        sourceLabel: article.title || "保存した記事",
        articleId: article.id
      });
    };

    const lines = String(article.markdown || "").replace(/\r\n/g, "\n").split("\n");
    let pendingHeadingEn = "";
    let pendingMeaningJa = "";

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].trim();
      if (!raw) continue;

      // 1) Markdown テーブル行（片方が英語、片方が日本語）
      if (raw.includes("|") && !/^\|?[\s:-]+\|[\s|:-]+$/.test(raw)) {
        const cells = raw.replace(/^\||\|$/g, "").split("|").map((c) => stripMarkdown(c));
        if (cells.length >= 2) {
          const enCell = cells.find((c) => hasEnglishWords(c) && !hasJapanese(c));
          const jaCell = cells.find((c) => hasJapanese(c));
          if (enCell && jaCell) {
            addPair(enCell, jaCell);
            continue;
          }
        }
      }

      // 2) 英語見出し（例: ### 1) hit the ground running）の記憶
      if (/^#{2,4}\s+/.test(raw)) {
        const headingText = stripMarkdown(raw);
        if (hasEnglishWords(headingText) && !hasJapanese(headingText)) {
          pendingHeadingEn = headingText;
          pendingMeaningJa = "";
        } else {
          pendingHeadingEn = "";
          pendingMeaningJa = "";
        }
        continue;
      }

      // 3) 「意味：」「日本語：」「訳：」などのラベル行
      const jaLabel = raw.match(/^(?:>\s*)?(?:\*\*)?(?:意味|日本語訳?|和訳|訳)(?:\*\*)?[：:]\s*(.+)$/);
      if (jaLabel) {
        const jaText = stripMarkdown(jaLabel[1]);
        pendingMeaningJa = jaText;
        if (pendingHeadingEn) {
          addPair(pendingHeadingEn, jaText);
        }
        continue;
      }

      // 4) 「例文：」「英語：」「EN：」などのラベル行
      const enLabel = raw.match(/^(?:>\s*)?(?:\*\*)?(?:例文|英語|英訳|EN|English|表現)(?:\*\*)?[：:]\s*(.+)$/i);
      if (enLabel) {
        const enText = stripMarkdown(enLabel[1]);
        // 次の行に日本語訳があるかチェック
        const nextRaw = (lines[i + 1] || "").trim();
        const nextJaLabel = nextRaw.match(/^(?:>\s*)?(?:\*\*)?(?:訳|日本語訳?|和訳|意味)(?:\*\*)?[：:]\s*(.+)$/);
        if (nextJaLabel) {
          addPair(enText, nextJaLabel[1]);
          i++;
        } else if (hasJapanese(enText) && hasEnglishWords(enText)) {
          // 1行に英語と日本語が括弧やスラッシュで並んでいる場合
          const split = enText.match(/^([A-Za-z0-9\s'".,!?~—\-]+)[（(／/](.+?)[）)]?$/);
          if (split) addPair(split[1], split[2]);
        } else if (pendingMeaningJa) {
          addPair(enText, pendingMeaningJa);
        }
        continue;
      }

      // 5) 1行の中に「英語表現 — 日本語訳」や「英語（日本語）」があるパターン
      const inlinePair = stripMarkdown(raw).match(/^([A-Za-z][A-Za-z0-9\s'".,!?~'\-]{3,})\s*(?:—|–|：|:|\s-\s)\s*(.+)$/);
      if (inlinePair && hasEnglishWords(inlinePair[1]) && hasJapanese(inlinePair[2])) {
        addPair(inlinePair[1], inlinePair[2]);
        continue;
      }

      // 6) 英語だけの行の直後に日本語の行が続くパターン（対訳リスト）
      const cleanCur = stripMarkdown(raw);
      const cleanNext = stripMarkdown(lines[i + 1] || "");
      if (
        cleanCur.length >= 8 &&
        hasEnglishWords(cleanCur) &&
        !hasJapanese(cleanCur) &&
        cleanNext.length >= 4 &&
        hasJapanese(cleanNext) &&
        !/^#{1,4}\s/.test(lines[i + 1] || "")
      ) {
        addPair(cleanCur, cleanNext);
        i++;
      }
    }

    return pairs;
  }

  /* ----- 全ソースから日英対訳まとめを構築 ----- */
  function buildBilingualSummary(articles = [], notes = [], customGuides = []) {
    const all = [];

    // 1. 保存済み記事から抽出
    articles.forEach((article) => {
      const extracted = extractPairsFromArticle(article);
      extracted.forEach((item) => all.push(item));
    });

    // 2. 用語・メモから英語ペアを抽出
    notes.forEach((note) => {
      if (hasEnglishWords(note.term) && note.meaning && hasJapanese(note.meaning)) {
        all.push({
          en: note.term,
          ja: note.meaning,
          sourceType: "note",
          sourceLabel: `用語・メモ (${note.category})`
        });
      }
    });

    // 3. 通訳ガイドQ&A（カスタム + デフォルト）から抽出
    const guides = [...(customGuides || []), ...DEFAULT_GUIDE_ITEMS];
    guides.forEach((g) => {
      all.push({
        en: g.questionEn,
        ja: g.questionJa,
        sourceType: "guide",
        sourceLabel: `通訳ガイド・質問 (${g.tag})`
      });
      all.push({
        en: g.answerEn,
        ja: g.answerJa,
        sourceType: "guide",
        sourceLabel: `通訳ガイド・回答 (${g.tag})`
      });
      (g.phrases || []).forEach((p) => {
        all.push({
          en: p.en,
          ja: p.ja,
          sourceType: "guide",
          sourceLabel: `通訳ガイド・重要表現 (${g.tag})`
        });
      });
    });

    return all;
  }

  /* ----- 英語音声読み上げ（Web Speech API） ----- */
  function speakEnglish(text, rate = 0.95) {
    if (!("speechSynthesis" in global)) {
      return false;
    }
    try {
      global.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ""));
      utter.lang = "en-US";
      utter.rate = rate;
      const voices = global.speechSynthesis.getVoices() || [];
      const preferred =
        voices.find((v) => v.lang === "en-US" && /Samantha|Google US English|Alex|Daniel|Natural/i.test(v.name)) ||
        voices.find((v) => v.lang && v.lang.startsWith("en-"));
      if (preferred) utter.voice = preferred;
      global.speechSynthesis.speak(utter);
      return true;
    } catch (err) {
      console.warn("Speech error:", err);
      return false;
    }
  }

  function stopSpeaking() {
    if ("speechSynthesis" in global) {
      global.speechSynthesis.cancel();
    }
  }

  MR.Guide = {
    DEFAULT_GUIDE_ITEMS,
    extractPairsFromArticle,
    buildBilingualSummary,
    speakEnglish,
    stopSpeaking
  };
})(window);
