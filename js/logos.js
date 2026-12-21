/* =========================================================
   js/logos.js — 「人生のロゴス」名言 & 格調高い英訳コレクション
   執行草舟『人生のロゴス 私を創った言葉たち』に収められた先人たちの座右銘と
   英訳・語彙・構文解説 ＋ ユーザーのお気に入り追加・編集・同期対応
   ========================================================= */
(function (global) {
  const MR = (global.MorningReader = global.MorningReader || {});

  const DEFAULT_LOGOS_ITEMS = [
    {
      id: "logos-henrique",
      author: "エンリケ（航海王子）",
      ja: "航海をすることが必要なのだ、生きることは必要ではない。",
      en: "We have to set sail—we don't have to stay alive.",
      note: "元々は古代ローマのポンペイウスが嵐の海へ出る際に語ったラテン語格言（Navigare necesse est, vivere non est necesse）で、エンリケ航海王子の座右銘としても知られます。文語寄りの直訳は “Sailing is necessary; living is not.”。ただ命をつなぐことより、自分の使命へ船出することこそが本質だという覚悟の言葉です。",
      vocab: [
        {
          en: "set sail",
          ja: "出航する、航海に出る／（比喩的に）新たな挑戦へ踏み出す",
          detail: "sail 単体より「帆を張って旅立つ」動きと勢いが出る定番熟語。set sail for ~ で「〜へ向けて船出する」。"
        },
        {
          en: "stay alive",
          ja: "生き続ける、命をつなぐ、ただ生き延びる",
          detail: "live よりも「ただ生存状態を保つ」ニュアンスが強く出るため、「挑戦（set sail）」との対比が一層鮮やかになります。"
        },
        {
          en: "necessary",
          ja: "必要な、不可欠な",
          detail: "文語訳 “Sailing is necessary; living is not.” の核となる単語。会話では have to / need to で言い換える方が自然に響きます。"
        }
      ],
      grammar: [
        {
          pattern: "have to ~（〜する必要がある）vs don't have to ~（〜する必要はない）",
          detail: "英語学習で最重要な区別！ must not は「〜してはいけない（禁止）」ですが、don't have to は「〜する必要はない（不必要）」。「生きてはいけない」ではなく「生き延びることは必須ではない」という原文の意味を口語で正確に表せます。"
        },
        {
          pattern: "ダッシュ（—）を使った対比構造",
          detail: "同じ主語＋助動詞（We have to ... — we don't have to ...）を並べて対比すると、会話で一拍置いたときに言葉の重みとリズムが生まれます。"
        },
        {
          pattern: "口語での主語選び（We / You）",
          detail: "日本語は主語を省きますが、英語の口語では「みんな（人間は）」という意味で We や You を置くと、格言でも血の通った話し言葉になります。"
        }
      ]
    },
    {
      id: "logos-weil",
      author: "No.11 シモーヌ・ヴェーユ / 執行草舟",
      ja: "「報いを受けることは、エネルギーの堕落になる。」我々が本来的に持つ美しさは、それが実現されるやいなや、汚濁に塗れてしまうのだ。美しかったあの初心が、あの希望が、何故に汚れた傲慢と満足に変わってしまうのか。",
      en: "Getting rewarded drains the purity right out of your energy. The beauty we naturally carry inside gets tainted the moment it actually comes true. How does that pure first spark—that hope we started with—end up turning into dirty arrogance and complacency?",
      note: "『人生のロゴス』No.11。文語訳は “To receive a reward is a degradation of energy.”。成功や見返りを手にした瞬間に、純粋だった初心が「慢心（complacency）」へと変質してしまう人間の脆さを鋭く突いた一節です。",
      vocab: [
        {
          en: "get rewarded",
          ja: "報いを受ける、見返りをもらう",
          detail: "receive a reward の口語表現。get + 過去分詞は話し言葉の受動態として超頻出です。"
        },
        {
          en: "drain ~ out of ...",
          ja: "…から〜を吸い尽くす、根こそぎ奪う",
          detail: "「水やエネルギーが抜けていく」イメージ。right out of で「ごっそり・まるごと」と強調できます。"
        },
        {
          en: "get tainted",
          ja: "汚される、汚濁に塗れる、純粋さを失う",
          detail: "dirty よりずっと深く「清らかだったものが毒や濁りに染まる」ニュアンスを持つ重要語（taint = 汚点・汚染する）。"
        },
        {
          en: "first spark",
          ja: "初心、最初に燃えた純粋な情熱の火種",
          detail: "「初心」を直訳せず spark（火花・ひらめき）で言い換えると、英語ネイティブに感情ごとスッと伝わります。"
        },
        {
          en: "arrogance",
          ja: "傲慢、思い上がり",
          detail: "形容詞は arrogant（傲慢な）。成功した人が陥りやすい慢心の代表語。"
        },
        {
          en: "complacency",
          ja: "自己満足、現状に甘んじた慢心",
          detail: "単なる良い意味の satisfaction（満足）ではなく、「もう十分だと向上心が止まった危険な満足」を指す上級語彙（形容詞 complacent）。"
        },
        {
          en: "turn into ~",
          ja: "〜へと変質する、〜に変わってしまう",
          detail: "become より「別物に変貌する」ニュアンスが強い会話の定番熟語。"
        }
      ],
      grammar: [
        {
          pattern: "the moment + S + V（〜するやいなや）",
          detail: "as soon as の口語的でドラマチックな言い換え。the moment it actually comes true =「それが実際に叶ったその瞬間に」。"
        },
        {
          pattern: "関係代名詞の省略：the beauty (that) we naturally carry inside",
          detail: "「私たちが本来内に秘めている美しさ」。that を省いて畳みかけることで、話し言葉の自然なリズムが生まれます。"
        },
        {
          pattern: "end up ~ing（結局〜することになってしまう）",
          detail: "How does A end up turning into B? =「Aはいったいどうして結局Bに変わり果ててしまうのか？」。意図せず悪い結果へ転落する嘆きにドンピシャの構文です。"
        }
      ]
    },
    {
      id: "logos-akutagawa",
      author: "芥川龍之介 / 執行草舟",
      ja: "「人生は一行のボオドレエルにも若かない」一行のボードレールとは、魂の根底に存在する、我々本来の真の価値を表している。その価値を目指して生きなければ、我々の人生は一行の詩にも及ばないのだ。真実の厳しさほど、本当の勇気を奮い立たせてくれるものはない。",
      en: "Life isn't even worth a single line of Baudelaire. That one line of Baudelaire stands for the real, authentic value buried deep at the bottom of our soul. If we don't live aiming for that value, our whole life won't even measure up to a single line of poetry. Nothing sparks real courage quite like the harshness of truth.",
      note: "芥川龍之介『或阿呆の一生』の有名な一節と、執行草舟による魂の解釈。「若（し）かない」＝「及ばない」。甘い慰めではなく、厳しい真実を直視することこそが本当の勇気に火をつけるという力強い言葉です。",
      vocab: [
        {
          en: "not even worth ~",
          ja: "〜の価値さえない、〜にも及ばない",
          detail: "even（〜さえ）を挟むことで、日本語の「一行にも若かない」の鋭いニュアンスがそのまま出ます。"
        },
        {
          en: "stand for ~",
          ja: "〜を表す、〜を象徴する",
          detail: "represent より会話で自然に使える頻出熟語。What does it stand for?（それは何を表しているの？）も定番です。"
        },
        {
          en: "authentic",
          ja: "本来の、本物の、偽りのない",
          detail: "借り物ではない「魂の本来の価値」を語るときに最適な形容詞。"
        },
        {
          en: "measure up to ~",
          ja: "〜に匹敵する、〜に及ぶ、水準に達する",
          detail: "「及ばない」の超ネイティブ表現。won't even measure up to a single line of poetry =「一行の詩にすら及ばない」。"
        },
        {
          en: "spark (courage)",
          ja: "（勇気・情熱を）奮い立たせる、火をつける",
          detail: "inspire よりさらに勢いがあり、「厳しさが勇気にパッと火をつける」臨場感が出る動詞です。"
        },
        {
          en: "harshness",
          ja: "厳しさ、容赦なさ、過酷さ",
          detail: "harsh（厳しい・耳の痛い）の名詞形。the harshness of truth =「真実の厳しさ」。"
        },
        {
          en: "buried deep at ~",
          ja: "〜の奥深くに眠っている・根底にある",
          detail: "過去分詞 buried（埋められた・奥深くにある）で「魂の根底に存在する」を情景豊かに表せます。"
        }
      ],
      grammar: [
        {
          pattern: "Nothing + 動詞 ~ quite like X（Xほど〜してくれるものはない）",
          detail: "否定主語 Nothing で最上級の意味を作る、英語で最もカッコいい定番構文のひとつ。Nothing beats ~（〜に勝るものはない）と同じ系統で会話でも大活躍します。"
        },
        {
          pattern: "動詞 + ~ing（付帯状況）：live aiming for ~",
          detail: "「〜を目指しながら生きる」。aim for（〜を目指す）を現在分詞にして live の後ろに置くことで、スッキリした1文に収まります。"
        },
        {
          pattern: "条件節 If we don't ~, ... won't ...（〜しなければ…しないだろう）",
          detail: "「その価値を目指して生きなければ、人生は及ばない」という強い因果関係を明快に言い切る構文です。"
        }
      ]
    },
    {
      id: "logos-gide",
      author: "アンドレ・ジード / 執行草舟",
      ja: "「人間は、幸福になるために生まれてきたのではない。」人間は、他者の幸福を祈るために生まれたのだ。宇宙の根源を恋するために生まれたのだ。",
      en: "We weren't born just to be happy. We were born to pray for other people's happiness. We were born to fall in love with the very source of the universe.",
      note: "フランスのノーベル文学賞作家アンドレ・ジードの言葉と、執行草舟の解釈。自分の小さな幸せに閉じこもるのではなく、他者を思い、宇宙の根源への深い恋心（憧憬）をもって生きることこそが人間の本質だという壮大な一節です。",
      vocab: [
        {
          en: "be born to ~",
          ja: "〜するために生まれてきた",
          detail: "人生の目的や使命を語る超定番表現。We weren't born just to ~ で「ただ〜するためだけに生まれたんじゃない」。"
        },
        {
          en: "pray for ~",
          ja: "〜を祈る、心から願う",
          detail: "wish for より深く切実な「祈り」のニュアンス。日常会話でも「本当にうまくいくよう願ってるよ」とよく使います。"
        },
        {
          en: "fall in love with ~",
          ja: "〜に恋をする、〜に深く惚れ込む",
          detail: "人だけでなく、音楽・仕事・自然・宇宙の根源など、心を奪われる対象すべてに使える生きた口語熟語です。"
        },
        {
          en: "the very source",
          ja: "まさにその根源、大もと",
          detail: "source（源・根源）に the very を添えて「表面ではなく、一番奥底の根源そのもの」を強調しています。"
        },
        {
          en: "the universe",
          ja: "宇宙（全体）",
          detail: "世界で唯一のものなので必ず定冠詞 the を付けます（space は無冠詞で「宇宙空間」）。"
        }
      ],
      grammar: [
        {
          pattern: "not just to A（ただAするためだけではない）",
          detail: "just を1語入れることで、幸福そのものを全否定するのではなく「自分の幸福だけが目的なのではない」という自然な口語ニュアンスになります。"
        },
        {
          pattern: "反復表現（アナフォラ）：We were born to ... / We were born to ...",
          detail: "同じ書き出しを2回畳みかけることで、スピーチや深い会話で聞き手の心に残る力強いリズムが生まれます。"
        },
        {
          pattern: "所有格：other people's happiness",
          detail: "「他者の幸福」。people は複数形ですが s で終わらないため、アポストロフィ＋s（people's）を付けます。"
        }
      ]
    },
    {
      id: "logos-nietzsche",
      author: "フリードリヒ・ニーチェ",
      ja: "人間は、克服せらるべき『何ものか』である。",
      en: "Man is something that must be overcome.",
      note: "『ツァラトゥストラはかく語りき』より。現状に安住せず、常に自己を超克し続ける人間の宿命を示す言葉。",
      vocab: [
        { en: "overcome", ja: "克服する、打ち勝つ、超克する", detail: "過去形 overcame、過去分詞 overcome。困難だけでなく「自分自身を超える」という意味でも使われる重厚な動詞。" }
      ],
      grammar: [
        { pattern: "something that must be + 過去分詞", detail: "関係代名詞 that + 助動詞の受動態。「〜されねばならない何ものか」。英語原典の定訳では荘厳な響きの shall（that shall be overcome）もよく使われます。" }
      ]
    },
    {
      id: "logos-nishida",
      author: "西田幾多郎",
      ja: "愛は、知の極点である。",
      en: "Love is the very pinnacle of knowledge.",
      note: "京都学派の哲学者・西田幾多郎『善の研究』の核心に通じる名言。知性を突き詰めた先にこそ真の愛がある。",
      vocab: [
        { en: "pinnacle", ja: "頂点、極点、最高峰", detail: "peak や top より格調高く、精神的・知的な「到達点の極み」を表す名語彙。" }
      ],
      grammar: [
        { pattern: "the very + 名詞（まさにその〜、〜の極み）", detail: "形容詞の very を the の直後に置くと「まさに〜そのもの」と強い強調になります（例：the very essence = まさに本質）。" }
      ]
    },
    {
      id: "logos-rolland",
      author: "ロマン・ロラン",
      ja: "英雄とは、自分に出来ることをする人間のことだ。",
      en: "A hero is someone who does what he can.",
      note: "特別な超人ではなく、目の前の自分にできることを逃げずにやり抜く者こそが英雄である。",
      vocab: [
        { en: "hero", ja: "英雄、勇者", detail: "複数形は heroes（-es に注意）。" }
      ],
      grammar: [
        { pattern: "関係代名詞 what（〜すること）", detail: "does what he can =「自分にできることをする」。can の後ろの do が省略されており、短い語数に凄みが出る名構文です。" }
      ]
    },
    {
      id: "logos-mill",
      author: "J・S・ミル",
      ja: "満足した豚であるより、不満足な人間である方が良い。",
      en: "It is better to be a human being dissatisfied than a pig satisfied.",
      note: "『功利主義論』の有名な一節。安楽な満足よりも、苦悩しながら問い続ける人間としての尊厳を選ぶ覚悟。",
      vocab: [
        { en: "dissatisfied", ja: "不満足な、満たされない", detail: "dis-（否定）+ satisfied（満足した）。" },
        { en: "human being", ja: "人間、人間という存在", detail: "person より「生物・種としての人間」「尊厳ある存在」を際立たせる表現。" }
      ],
      grammar: [
        { pattern: "形容詞の後置修飾：a human being dissatisfied", detail: "普通は a dissatisfied human being と前に置きますが、あえて名詞の後ろに置くことで「満足／不満足」の対比が鋭く際立つ格言特有の語順です。" }
      ]
    },
    {
      id: "logos-alain",
      author: "アラン",
      ja: "魂とは、肉体を拒絶する何ものかである。",
      en: "The soul is something that refuses the body.",
      note: "フランスの哲学者アランの言葉。本能や肉体の都合に流されず、それを突き放す意志にこそ魂が宿る。",
      vocab: [
        { en: "soul", ja: "魂、精神", detail: "spirit（気概・精神）より、個人の奥底にある揺るがない核を指します。" },
        { en: "refuse", ja: "拒絶する、断固として拒む", detail: "reject と並び「意志を持って退ける」強い動詞。" }
      ],
      grammar: [
        { pattern: "抽象概念の定義：The + 単数名詞 is ~", detail: "The soul / The body と the を付けることで、特定の誰かの体ではなく「魂というもの」「肉体というもの」という普遍概念を表します。" }
      ]
    },
    {
      id: "logos-bloch",
      author: "エルンスト・ブロッホ",
      ja: "現実の創世記は、初めにではなく終わりにある。",
      en: "True genesis is not at the beginning, but at the end.",
      note: "ドイツの哲学者ブロッホ『希望の原理』の結語。物事の本当の意味や始まりは、やり遂げた終着点にこそ現れる。",
      vocab: [
        { en: "genesis", ja: "創世記、起源、発生", detail: "旧約聖書の『創世記（Genesis）』に由来する、極めて重厚な名詞。" }
      ],
      grammar: [
        { pattern: "not A, but B（AではなくBである）", detail: "at the beginning と at the end の対称構造が美しく、一読して記憶に焼き付く対比構文です。" }
      ]
    },
    {
      id: "logos-unamuno",
      author: "ミゲール・デ・ウナムーノ",
      ja: "真の愛は、苦しみの中にしか存在しない。",
      en: "True love exists only in the midst of suffering.",
      note: "スペインの哲学者ウナムーノの言葉。痛みを避けては、本当に深い愛には到達できない。",
      vocab: [
        { en: "in the midst of ~", ja: "〜のただ中で、〜の真っ只中に", detail: "in the middle of より文学的・哲学的な響きを持つ熟語。" },
        { en: "suffering", ja: "苦しみ、苦悩", detail: "pain（物理的な痛み）より深く、精神的・実存的な苦悩を指します。" }
      ],
      grammar: [
        { pattern: "exist only in ~（〜の中にのみ存在する）", detail: "only を前置詞句の直前に置くことで「他のどこにもなく、まさにそこだけに」と限定を鋭く効かせます。" }
      ]
    },
    {
      id: "logos-ango",
      author: "坂口安吾",
      ja: "人は正しく堕ちる道を堕ちきることが必要なのだ。",
      en: "One must fall all the way down the right path of falling.",
      note: "『堕落論』の思想を象徴する言葉。偽りの美徳にしがみつかず、徹底的に堕ちきった先で初めて本当の自分に出会える。",
      vocab: [
        { en: "all the way down", ja: "底まで完全に、最後まで徹底的に", detail: "「堕ちきる」の徹底ぶりを表す力強い口語・文学表現。" }
      ],
      grammar: [
        { pattern: "総称代名詞 One（人というもの、人間は）", detail: "you や people より思索的・格言的な響きで「人間たるもの〜しなければならない」を表現できます。" }
      ]
    },
    {
      id: "logos-mishima",
      author: "三島由紀夫",
      ja: "人間の肉体でそこに到達できなくても、どうしてそこへ到達できないはずがあろうか。",
      en: "Even if the human body cannot reach that place, how could it possibly be impossible to reach it?",
      note: "肉体の限界を超えてなお理想へ迫ろうとする、精神の激しい飛躍を刻んだ言葉。",
      vocab: [
        { en: "possibly", ja: "いったい（疑問文・否定文で強い強調）", detail: "how could ~ possibly ...? で「いったいどうして〜などあり得ようか」という強い反語になります。" }
      ],
      grammar: [
        { pattern: "Even if ~ + 反語疑問（how could ...?）", detail: "「たとえ〜だとしても、どうして〜でないはずがあろうか（いや、必ず到達できる）」。強い意志と情熱を込める高度な修辞構文です。" }
      ]
    }
  ];

  MR.Logos = {
    DEFAULT_LOGOS_ITEMS
  };
})(window);
