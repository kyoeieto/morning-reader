/* =========================================================
   js/quotes.js — 執行草舟の著作 & 『葉隠』収録名言データ
   - 全収録名言を自然な口語英語＋単語・熟語・構文・文法解説で統一
   - Morning Reader /js/logos.js の全IDを引き継ぎ互換維持
   ========================================================= */
(function (global) {
  const HG = (global.Hagakure = global.Hagakure || {});

  const BOOK_OPTIONS = [
    "『葉隠』",
    "『人生のロゴス』",
    "『超葉隠論』",
    "『生くる』",
    "『根源へ』",
    "『魂の燃焼へ』",
    "その他・先人の言葉"
  ];

  const BOOK_DEFAULT_AUTHORS = {
    "『葉隠』": "山本常朝『葉隠』",
    "『人生のロゴス』": "執行草舟『人生のロゴス』",
    "『超葉隠論』": "執行草舟『超葉隠論』",
    "『生くる』": "執行草舟『生くる』",
    "『根源へ』": "執行草舟『根源へ』",
    "『魂の燃焼へ』": "執行草舟『魂の燃焼へ』",
    "その他・先人の言葉": "執行草舟"
  };

  const DEFAULT_QUOTES = [
    /* ===== 『葉隠』 ===== */
    {
      id: "hagakure-bushido",
      book: "『葉隠』",
      author: "山本常朝『葉隠』聞書第一",
      ja: "武士道と云ふは、死ぬ事と見付けたり。",
      en: "When it comes down to it, I found the way of the warrior is simply about choosing death without hesitation.",
      note: "『葉隠』を象徴する最も有名な一節。「生への執着を捨て、今この瞬間に命を懸け切ることでこそ、人は初めて本当に生きられる」という覚悟の言葉です。",
      vocab: [
        {
          en: "when it comes down to it",
          ipa: "/wɛn ɪt kʌmz daʊn tuː ɪt/",
          ja: "突き詰めて言えば、要するに",
          detail: "複雑な本質を一言でズバッと言い切る超頻出の口語フレーズ。"
        },
        {
          en: "without hesitation",
          ipa: "/wɪˈðaʊt ˌhɛzɪˈteɪʃən/",
          ja: "ためらわずに、迷いなく",
          detail: "hesitate（ためらう）の名詞形 hesitation を使った自然な表現。覚悟の潔さを表します。"
        }
      ],
      grammar: [
        {
          pattern: "I found (that) + S + V（〜だと突き止めた・見出した）",
          detail: "原文の「見付けたり」を、話し言葉で自然な I found ... で表現しています。"
        },
        {
          pattern: "be simply about ~ing（要するに〜することだ）",
          detail: "物事の本質を口語でシンプルに定義するときの定番パターンです。"
        }
      ]
    },
    {
      id: "hagakure-every-morning",
      book: "『葉隠』",
      author: "山本常朝『葉隠』聞書第一",
      ja: "毎朝毎夕、改めては死に改めては死に、常住死身になりて居る時は、武道に自由を得、一生落度なく家職を仕果すべきなり。",
      en: "If you let yourself die fresh every morning and every evening—living as if you're already dead—you'll find true freedom in your way and see your life's calling through with zero regrets.",
      note: "「常住死身（じょうじゅうしにみ）」の教え。毎朝・毎夕に一度死んだつもりになって執着を洗い流せば、恐れから解き放たれて真の自由を得て、自らの天職を全うできるという境地です。",
      vocab: [
        {
          en: "let yourself ~",
          ipa: "/lɛt jʊərˈsɛlf/",
          ja: "思い切って自分を〜させる、〜に委ねる",
          detail: "口語でとてもよく使う表現。let yourself die fresh で「毎回まっさらな気持ちで死に切る」。"
        },
        {
          en: "see ~ through",
          ipa: "/siː ... θruː/",
          ja: "〜を最後までやり抜く、仕果す",
          detail: "途中で投げ出さず完遂する意味の重要な句動詞。see your calling through =「天職を全うする」。"
        },
        {
          en: "life's calling",
          ipa: "/laɪfs ˈkɔːlɪŋ/",
          ja: "天職、一生を懸ける使命（家職）",
          detail: "単なる仕事（job）ではなく、内側から呼ばれるような使命感を calling と言います。"
        }
      ],
      grammar: [
        {
          pattern: "as if you're already dead（まるで既に死んでいるかのように）",
          detail: "話し言葉では仮定法の were より直説法の you're を使う方が自然で臨場感が出ます。"
        },
        {
          pattern: "with zero regrets（悔いをひとつも残さずに）",
          detail: "without any regrets を口語でキュッと引き締めた表現です。"
        }
      ]
    },
    {
      id: "hagakure-win-self",
      book: "『葉隠』",
      author: "山本常朝『葉隠』聞書第一",
      ja: "人に勝つ道は知らず、我に勝つ道を知りたり。",
      en: "I don't know how to beat other people—but I sure know how to beat myself.",
      note: "他者との競争や比較に心を奪われるのではなく、昨日の弱い自分に打ち克つことだけに集中する。執行草舟の「己との戦い」という思想にも深く通じる言葉です。",
      vocab: [
        {
          en: "beat other people",
          ipa: "/biːt ˈʌðər ˈpiːpəl/",
          ja: "他人に勝つ、負かす",
          detail: "「人に勝つ」は win ではなく beat + 人 を使うのが自然な口語英語です。"
        },
        {
          en: "sure know",
          ipa: "/ʃʊər noʊ/",
          ja: "確かに知っている、間違いなく分かっている",
          detail: "口語の強調表現。I do know よりもさらに話し言葉らしい力強さが出ます。"
        }
      ],
      grammar: [
        {
          pattern: "how to + 動詞の原形（〜する道・方法）",
          detail: "the way to ~ より口語的でリズムよく「〜するやり方・道」を表せます。"
        }
      ]
    },
    {
      id: "hagakure-seven-breaths",
      book: "『葉隠』",
      author: "山本常朝『葉隠』聞書第一",
      ja: "大事の思案は軽くすべし。小事の思案は重くすべし。",
      en: "Don't overthink the big decisions—make them lightly. It's the small ones you need to think through carefully.",
      note: "いざという一大事のときに計算高く迷っていては機を逃す。平素の小さなことこそ丁寧に考え抜き、大局の決断は直観と覚悟でスパッと下せという実践の知恵です。",
      vocab: [
        {
          en: "overthink",
          ipa: "/ˌoʊvərˈθɪŋk/",
          ja: "考えすぎる、思い悩む",
          detail: "日常会話で超頻出の動詞。Don't overthink it!（考えすぎるな！）はそのまま使えます。"
        },
        {
          en: "think ~ through",
          ipa: "/θɪŋk ... θruː/",
          ja: "〜を最後までじっくり考え抜く",
          detail: "through が付くと「細部まで抜け漏れなく考え切る」ニュアンスになります。"
        }
      ],
      grammar: [
        {
          pattern: "強調構文：It's A (that) you need to ~（〜すべきなのはAの方だ）",
          detail: "「大事ではなく、小事の方こそ慎重に考えるべきだ」という対比を会話で際立たせる定番構文です。"
        }
      ]
    },

    /* ===== 執行草舟の著作 ===== */
    {
      id: "shigyo-ikuru-burn",
      book: "『生くる』",
      author: "執行草舟『生くる』",
      ja: "人間は、死を意識した瞬間に初めて、本当に生き始める。",
      en: "You only really start living the moment you look death straight in the eye.",
      note: "『生くる』の根幹を貫く思想。死を遠ざけて漫然と延命するのではなく、有限の生を直視して魂を燃焼させるとき、一日の密度が劇的に変わります。",
      vocab: [
        {
          en: "look ~ straight in the eye",
          ipa: "/lʊk ... streɪt ɪn ði aɪ/",
          ja: "〜を真っ正面から直視する、目を逸らさず向き合う",
          detail: "face the reality より生き生きとした口語イディオム。「死を真正面から見つめる」迫力が出ます。"
        }
      ],
      grammar: [
        {
          pattern: "You only ~ the moment ...（…した瞬間に初めて〜する）",
          detail: "口語では主語を一般の You にすると、聞き手の胸に直接響く自然な言い回しになります。"
        }
      ]
    },
    {
      id: "shigyo-chohagakure-madness",
      book: "『超葉隠論』",
      author: "執行草舟『超葉隠論』",
      ja: "常識という檻の中で小さくまとまるな。魂が震える方へ、死狂いの一歩を踏み出せ。",
      en: "Don't shrink yourself to fit inside the cage of common sense. Take one fearless step toward whatever makes your soul tremble.",
      note: "『葉隠』の「死狂ひ（しにぐるい）」を現代に蘇らせる執行草舟の語り。打算や世間体の檻を破り、魂が本気で震える方角へ一歩を踏み出す勇気を問います。",
      vocab: [
        {
          en: "shrink yourself",
          ipa: "/ʃrɪŋk jʊərˈsɛlf/",
          ja: "自分を小さく縮こまらせる",
          detail: "shrink は「縮む・縮める」。自分を押し殺して小さくまとまる比喩として英語圏でも非常に伝わりやすい表現です。"
        },
        {
          en: "common sense",
          ipa: "/ˈkɑːmən sɛns/",
          ja: "常識、世間の当たり前",
          detail: "ここでは the cage of common sense（常識という檻）として使っています。"
        },
        {
          en: "tremble",
          ipa: "/ˈtrɛmbəl/",
          ja: "震える（感動・畏敬・緊張で）",
          detail: "shake より繊細で、魂や心が深く揺さぶられて震えるニュアンスを持ちます。"
        }
      ],
      grammar: [
        {
          pattern: "関係代名詞 whatever（〜するものは何でも）",
          detail: "toward whatever makes your soul tremble =「あなたの魂を震わせるものなら何でも、そちらの方角へ」。"
        },
        {
          pattern: "使役動詞 make + O + 動詞の原形",
          detail: "makes your soul tremble で「あなたの魂を震えさせる」。感情や反応を引き起こす超頻出構文です。"
        }
      ]
    },

    /* ===== 『人生のロゴス』収録13件（口語英語統一・ID完全互換） ===== */
    {
      id: "logos-henrique",
      book: "『人生のロゴス』",
      author: "エンリケ（航海王子）",
      ja: "航海をすることが必要なのだ、生きることは必要ではない。",
      en: "We have to set sail—we don't have to stay alive.",
      note: "元々は古代ローマのポンペイウスが嵐の海へ出る際に語ったラテン語格言で、エンリケ航海王子の座右銘としても知られます。ただ命をつなぐことより、自分の使命へ船出することこそが本質だという覚悟の言葉です。",
      vocab: [
        {
          en: "set sail",
          ipa: "/sɛt seɪl/",
          ja: "出航する、航海に出る／新たな挑戦へ踏み出す",
          detail: "sail 単体より「帆を張って旅立つ」動きと勢いが出る定番熟語。"
        },
        {
          en: "stay alive",
          ipa: "/steɪ əˈlaɪv/",
          ja: "生き続ける、ただ生き延びる",
          detail: "live よりも「ただ生存状態を保つ」ニュアンスが強く出るため、「挑戦（set sail）」との対比が一層鮮やかになります。"
        }
      ],
      grammar: [
        {
          pattern: "have to ~（〜する必要がある）vs don't have to ~（〜する必要はない）",
          detail: "must not は「〜してはいけない（禁止）」ですが、don't have to は「〜する必要はない（不必要）」。口語で正確に意味を表せます。"
        },
        {
          pattern: "ダッシュ（—）を使った対比構造",
          detail: "同じ主語＋助動詞を並べて対比すると、会話で一拍置いたときに言葉の重みとリズムが生まれます。"
        }
      ]
    },
    {
      id: "logos-weil",
      book: "『人生のロゴス』",
      author: "No.11 シモーヌ・ヴェーユ / 執行草舟",
      ja: "「報いを受けることは、エネルギーの堕落になる。」我々が本来的に持つ美しさは、それが実現されるやいなや、汚濁に塗れてしまうのだ。美しかったあの初心が、あの希望が、何故に汚れた傲慢と満足に変わってしまうのか。",
      en: "Getting rewarded drains the purity right out of your energy. The beauty we naturally carry inside gets tainted the moment it actually comes true. How does that pure first spark—that hope we started with—end up turning into dirty arrogance and complacency?",
      note: "『人生のロゴス』No.11。成功や見返りを手にした瞬間に、純粋だった初心が「慢心（complacency）」へと変質してしまう人間の脆さを鋭く突いた一節です。",
      vocab: [
        {
          en: "get rewarded",
          ipa: "/ɡɛt rɪˈwɔːrdɪd/",
          ja: "報いを受ける、見返りをもらう",
          detail: "receive a reward の口語表現。get + 過去分詞は話し言葉の受動態として超頻出です。"
        },
        {
          en: "drain ~ out of ...",
          ipa: "/dreɪn ... aʊt ʌv/",
          ja: "…から〜を吸い尽くす、根こそぎ奪う",
          detail: "right out of で「ごっそり・まるごと」と強調できます。"
        },
        {
          en: "get tainted",
          ipa: "/ɡɛt ˈteɪntɪd/",
          ja: "汚される、汚濁に塗れる、純粋さを失う",
          detail: "清らかだったものが毒や濁りに染まるニュアンスを持つ重要語。"
        },
        {
          en: "first spark",
          ipa: "/fɜːrst spɑːrk/",
          ja: "初心、最初に燃えた純粋な情熱の火種",
          detail: "「初心」を spark（火花・ひらめき）で言い換えると感情ごとスッと伝わります。"
        },
        {
          en: "complacency",
          ipa: "/kəmˈpleɪsənsi/",
          ja: "自己満足、現状に甘んじた慢心",
          detail: "向上心が止まった危険な満足を指す語彙（形容詞 complacent）。"
        }
      ],
      grammar: [
        {
          pattern: "the moment + S + V（〜するやいなや）",
          detail: "as soon as の口語的でドラマチックな言い換え。"
        },
        {
          pattern: "end up ~ing（結局〜することになってしまう）",
          detail: "意図せず悪い結果へ転落する嘆きにドンピシャの口語構文です。"
        }
      ]
    },
    {
      id: "logos-akutagawa",
      book: "『人生のロゴス』",
      author: "芥川龍之介 / 執行草舟",
      ja: "「人生は一行のボオドレエルにも若かない」一行のボードレールとは、魂の根底に存在する、我々本来の真の価値を表している。その価値を目指して生きなければ、我々の人生は一行の詩にも及ばないのだ。真実の厳しさほど、本当の勇気を奮い立たせてくれるものはない。",
      en: "Life isn't even worth a single line of Baudelaire. That one line of Baudelaire stands for the real, authentic value buried deep at the bottom of our soul. If we don't live aiming for that value, our whole life won't even measure up to a single line of poetry. Nothing sparks real courage quite like the harshness of truth.",
      note: "芥川龍之介『或阿呆の一生』の一節と執行草舟による魂の解釈。甘い慰めではなく、厳しい真実を直視することこそが本当の勇気に火をつけるという力強い言葉です。",
      vocab: [
        {
          en: "not even worth ~",
          ipa: "/nɑːt ˈiːvən wɜːrθ/",
          ja: "〜の価値さえない、〜にも及ばない",
          detail: "even を挟むことで「一行にも若かない」の鋭いニュアンスがそのまま出ます。"
        },
        {
          en: "stand for ~",
          ipa: "/stænd fɔːr/",
          ja: "〜を表す、〜を象徴する",
          detail: "represent より会話で自然に使える頻出熟語。"
        },
        {
          en: "measure up to ~",
          ipa: "/ˈmɛʒər ʌp tuː/",
          ja: "〜に匹敵する、〜に及ぶ",
          detail: "「及ばない」の超ネイティブ口語表現。"
        },
        {
          en: "spark (courage)",
          ipa: "/spɑːrk ˈkɜːrɪdʒ/",
          ja: "（勇気・情熱に）火をつける、奮い立たせる",
          detail: "厳しさが勇気にパッと火をつける臨場感が出る動詞です。"
        }
      ],
      grammar: [
        {
          pattern: "Nothing + 動詞 ~ quite like X（Xほど〜してくれるものはない）",
          detail: "否定主語 Nothing で最上級の意味を作る、口語でも映える定番構文。"
        },
        {
          pattern: "live aiming for ~（〜を目指しながら生きる）",
          detail: "aim for を現在分詞にして live の後ろに置くスッキリした表現です。"
        }
      ]
    },
    {
      id: "logos-gide",
      book: "『人生のロゴス』",
      author: "アンドレ・ジード / 執行草舟",
      ja: "「人間は、幸福になるために生まれてきたのではない。」人間は、他者の幸福を祈るために生まれたのだ。宇宙の根源を恋するために生まれたのだ。",
      en: "We weren't born just to be happy. We were born to pray for other people's happiness. We were born to fall in love with the very source of the universe.",
      note: "アンドレ・ジードの言葉と執行草舟の解釈。自分の小さな幸せに閉じこもるのではなく、他者を思い、宇宙の根源への深い恋心をもって生きることこそが人間の本質だという一節です。",
      vocab: [
        {
          en: "be born to ~",
          ipa: "/biː bɔːrn tuː/",
          ja: "〜するために生まれてきた",
          detail: "人生の目的や使命を語る超定番表現。"
        },
        {
          en: "pray for ~",
          ipa: "/preɪ fɔːr/",
          ja: "〜を祈る、心から願う",
          detail: "wish for より深く切実な「祈り」のニュアンス。"
        },
        {
          en: "fall in love with ~",
          ipa: "/fɔːl ɪn lʌv wɪð/",
          ja: "〜に恋をする、深く惚れ込む",
          detail: "人だけでなく、音楽・仕事・宇宙の根源など心を奪われる対象すべてに使えます。"
        }
      ],
      grammar: [
        {
          pattern: "not just to A（ただAするためだけではない）",
          detail: "just を1語入れることで、幸福を全否定せず「自分の幸福だけが目的なのではない」という自然な口語になります。"
        },
        {
          pattern: "反復表現：We were born to ... / We were born to ...",
          detail: "同じ書き出しを畳みかけることで、話し言葉に力強いリズムが生まれます。"
        }
      ]
    },
    {
      id: "logos-nietzsche",
      book: "『人生のロゴス』",
      author: "フリードリヒ・ニーチェ",
      ja: "人間は、克服せらるべき『何ものか』である。",
      en: "We're not a finished product—being human is something we're meant to grow past and overcome.",
      note: "『ツァラトゥストラはかく語りき』より。現状の自分に安住せず、常に自分自身を超え続ける人間の宿命を示す言葉です。",
      vocab: [
        {
          en: "grow past ~",
          ipa: "/ɡroʊ pæst/",
          ja: "〜を乗り越えて成長する、卒業する",
          detail: "過去の自分の殻を破って先へ進むニュアンスの自然な口語熟語。"
        },
        {
          en: "be meant to ~",
          ipa: "/biː mɛnt tuː/",
          ja: "〜する運命にある、〜するようになっている",
          detail: "must よりも「人間とは本来そういうものだ」という深い宿命感を口語で表せます。"
        },
        {
          en: "overcome",
          ipa: "/ˌoʊvərˈkʌm/",
          ja: "克服する、打ち勝つ、超克する",
          detail: "困難だけでなく「自分の限界を超える」という意味でもよく使われる動詞。"
        }
      ],
      grammar: [
        {
          pattern: "動名詞主語：being human is ~（人間であるということは〜だ）",
          detail: "文語の Man is ... ではなく being human とすると、現代の自然な話し言葉になります。"
        }
      ]
    },
    {
      id: "logos-nishida",
      book: "『人生のロゴス』",
      author: "西田幾多郎",
      ja: "愛は、知の極点である。",
      en: "At the very peak of knowing, what you find is love.",
      note: "京都学派の哲学者・西田幾多郎『善の研究』の核心に通じる名言。知性を突き詰めた先にこそ真の愛がある。",
      vocab: [
        {
          en: "at the very peak of ~",
          ipa: "/æt ðə ˈvɛri piːk ʌv/",
          ja: "〜のまさに頂点で、極みにおいて",
          detail: "the very を添えることで「一番の極点」をグッと強調できます。"
        },
        {
          en: "knowing",
          ipa: "/ˈnoʊɪŋ/",
          ja: "知ること、知性・理解",
          detail: "knowledge より動的で「深く知り尽くしていく営み」のニュアンスが出ます。"
        }
      ],
      grammar: [
        {
          pattern: "関係代名詞 what：what you find is ~（そこで出会うものこそ〜だ）",
          detail: "結論の love を文末に置くことで、口語でも余韻と重みが生まれます。"
        }
      ]
    },
    {
      id: "logos-rolland",
      book: "『人生のロゴス』",
      author: "ロマン・ロラン",
      ja: "英雄とは、自分に出来ることをする人間のことだ。",
      en: "A real hero is just someone who actually does what they can.",
      note: "特別な超人ではなく、目の前の自分にできることを逃げずにやり抜く者こそが英雄である。",
      vocab: [
        {
          en: "actually",
          ipa: "/ˈæktʃuəli/",
          ja: "実際に、口先だけでなく本当に",
          detail: "口語で actually を1語挟むと「言うだけでなく本当に行動する」ニュアンスが一気に立ちます。"
        }
      ],
      grammar: [
        {
          pattern: "someone who + 動詞（〜する人）＋ 単数 they",
          detail: "現代の口語英語では someone を he ではなく they で受けるのが最も自然です。"
        },
        {
          pattern: "what they can（自分にできること）",
          detail: "can の後ろの do が省略されており、短い語数にキレが出る名フレーズです。"
        }
      ]
    },
    {
      id: "logos-mill",
      book: "『人生のロゴス』",
      author: "J・S・ミル",
      ja: "満足した豚であるより、不満足な人間である方が良い。",
      en: "I'd rather be a restless, unsatisfied human than a fat, happy pig.",
      note: "『功利主義論』の有名な一節。安楽な満足よりも、苦悩しながら問い続ける人間としての尊厳を選ぶ覚悟。",
      vocab: [
        {
          en: "would rather A than B",
          ipa: "/wʊd ˈræðər ... ðæn/",
          ja: "BするくらいならAする方がましだ",
          detail: "口語で「〜よりむしろこっちを選ぶ」と言い切るときの最強フレーズ（I'd rather ...）。"
        },
        {
          en: "restless",
          ipa: "/ˈrɛstləs/",
          ja: "落ち着かない、現状に満足できず求め続ける",
          detail: "単なる不満ではなく「もっと先を求める魂の渇き」を表せる表現です。"
        }
      ],
      grammar: [
        {
          pattern: "I'd rather be A than B（BであるよりAでありたい）",
          detail: "It is better to ... よりも自分の覚悟・選択として血の通った話し言葉になります。"
        }
      ]
    },
    {
      id: "logos-alain",
      book: "『人生のロゴス』",
      author: "アラン",
      ja: "魂とは、肉体を拒絶する何ものかである。",
      en: "Your soul is the part of you that says no to your body.",
      note: "フランスの哲学者アランの言葉。本能や肉体の都合に流されず、それを突き放す意志にこそ魂が宿る。",
      vocab: [
        {
          en: "say no to ~",
          ipa: "/seɪ noʊ tuː/",
          ja: "〜にノーと言う、〜を断固拒絶する",
          detail: "refuse よりも口語的で、自分の意志でキッパリ退ける力強さが出ます。"
        },
        {
          en: "the part of you that ~",
          ipa: "/ðə pɑːrt ʌv juː ðæt/",
          ja: "自分の中の〜する部分",
          detail: "内面の働きを英語で語るときにとても使いやすい口語表現です。"
        }
      ],
      grammar: [
        {
          pattern: "関係代名詞 that の限定用法",
          detail: "the part of you that says no to your body =「肉体の都合に『ノー』と言える自分の中の核」。"
        }
      ]
    },
    {
      id: "logos-bloch",
      book: "『人生のロゴス』",
      author: "エルンスト・ブロッホ",
      ja: "現実の創世記は、初めにではなく終わりにある。",
      en: "The real beginning doesn't happen at the start—it shows up at the very end.",
      note: "ドイツの哲学者ブロッホ『希望の原理』の結語。物事の本当の意味や始まりは、やり遂げた終着点にこそ現れる。",
      vocab: [
        {
          en: "show up",
          ipa: "/ʃoʊ ʌp/",
          ja: "姿を現す、ようやく見えてくる",
          detail: "会話の超定番句動詞。「本当の始まりは最後にようやく姿を現す」という自然な語り口になります。"
        },
        {
          en: "at the very end",
          ipa: "/æt ðə ˈvɛri ɛnd/",
          ja: "まさにその終着点で、一番最後に",
          detail: "at the end に very を挟むだけで「とことんやり切った果てに」という重みが出ます。"
        }
      ],
      grammar: [
        {
          pattern: "否定文 — 肯定文 のダッシュ対比",
          detail: "doesn't happen at the start — it shows up at the very end と2文に分けると、口語で一拍置いた説得力が生まれます。"
        }
      ]
    },
    {
      id: "logos-unamuno",
      book: "『人生のロゴス』",
      author: "ミゲール・デ・ウナムーノ",
      ja: "真の愛は、苦しみの中にしか存在しない。",
      en: "Real love only lives right in the middle of suffering.",
      note: "スペインの哲学者ウナムーノの言葉。痛みを避けては、本当に深い愛には到達できない。",
      vocab: [
        {
          en: "right in the middle of ~",
          ipa: "/raɪt ɪn ðə ˈmɪdəl ʌv/",
          ja: "〜のど真ん中に、まさに〜のただ中で",
          detail: "right を頭に付けるのがネイティブ口語のコツ。「まさに苦しみのど真ん中に」と鋭く響きます。"
        },
        {
          en: "suffering",
          ipa: "/ˈsʌfərɪŋ/",
          ja: "苦しみ、苦悩",
          detail: "pain（物理的な痛み）より深く、精神的・実存的な苦悩を指します。"
        }
      ],
      grammar: [
        {
          pattern: "only + 動詞 + 場所句（〜の中にしか生きない・存在しない）",
          detail: "exist より lives を使うと、愛が息づいているような生きた口語になります。"
        }
      ]
    },
    {
      id: "logos-ango",
      book: "『人生のロゴス』",
      author: "坂口安吾",
      ja: "人は正しく堕ちる道を堕ちきることが必要なのだ。",
      en: "You have to fall all the way down—along the right path of falling.",
      note: "『堕落論』の思想を象徴する言葉。偽りの美徳にしがみつかず、徹底的に堕ちきった先で初めて本当の自分に出会える。",
      vocab: [
        {
          en: "all the way down",
          ipa: "/ɔːl ðə weɪ daʊn/",
          ja: "底まで完全に、最後まで徹底的に",
          detail: "「堕ちきる」の徹底ぶりを表す力強い口語表現。"
        }
      ],
      grammar: [
        {
          pattern: "You have to ~（人は〜しなければいけない）",
          detail: "文語の One must ~ を口語の You have to ~ に言い換えることで、語りかけるような迫力が出ます。"
        }
      ]
    },
    {
      id: "logos-mishima",
      book: "『人生のロゴス』",
      author: "三島由紀夫",
      ja: "人間の肉体でそこに到達できなくても、どうしてそこへ到達できないはずがあろうか。",
      en: "Even if our body can't make it there, why on earth wouldn't we still be able to reach it?",
      note: "肉体の限界を超えてなお理想へ迫ろうとする、精神の激しい飛躍を刻んだ言葉。",
      vocab: [
        {
          en: "make it there",
          ipa: "/meɪk ɪt ðɛər/",
          ja: "そこにたどり着く、到達する",
          detail: "reach よりはるかに会話的な「なんとか辿り着く」の定番熟語。"
        },
        {
          en: "why on earth ~?",
          ipa: "/waɪ ɑːn ɜːrθ/",
          ja: "いったいどうして〜なのか？（強い反語）",
          detail: "on earth を疑問詞の後ろに置くと「そんなはずがあるものか！」という強い感情が乗ります。"
        }
      ],
      grammar: [
        {
          pattern: "Even if ~, why on earth wouldn't we ...?（たとえ〜でも、どうして出来ないはずがあろうか）",
          detail: "反語疑問を自然な話し言葉で言い切る表現です。"
        }
      ]
    }
  ];

  function inferBook(item) {
    if (item && item.book && String(item.book).trim()) {
      return String(item.book).trim();
    }
    const text = `${(item && item.author) || ""} ${(item && item.note) || ""}`;
    if (text.includes("超葉隠論")) return "『超葉隠論』";
    if (text.includes("葉隠")) return "『葉隠』";
    if (text.includes("人生のロゴス")) return "『人生のロゴス』";
    if (text.includes("生くる")) return "『生くる』";
    if (text.includes("根源へ")) return "『根源へ』";
    if (text.includes("魂の燃焼へ")) return "『魂の燃焼へ』";
    const match = text.match(/『([^』]+)』/);
    if (match) return `『${match[1]}』`;
    if (text.includes("執行草舟")) return "『人生のロゴス』";
    return "その他・先人の言葉";
  }

  function normalizeQuote(item) {
    return {
      id: item.id || `custom-logos-${Date.now()}`,
      book: inferBook(item),
      author: String(item.author || "執行草舟").trim(),
      ja: String(item.ja || "").trim(),
      en: String(item.en || "").trim(),
      note: String(item.note || "").trim(),
      vocab: Array.isArray(item.vocab) ? item.vocab : [],
      grammar: Array.isArray(item.grammar) ? item.grammar : [],
      isCustom: Boolean(item.isCustom)
    };
  }

  function mergeQuotes(customLogos) {
    const customList = Array.isArray(customLogos) ? customLogos : [];
    const customById = new Map();
    const extraCustom = [];

    const defaultIds = new Set(DEFAULT_QUOTES.map((q) => q.id));
    customList.forEach((item) => {
      if (!item || !item.ja) return;
      const norm = normalizeQuote({ ...item, isCustom: true });
      if (defaultIds.has(norm.id)) {
        customById.set(norm.id, norm);
      } else {
        extraCustom.push(norm);
      }
    });

    const mergedDefaults = DEFAULT_QUOTES.map((d) => {
      if (customById.has(d.id)) {
        return { ...d, ...customById.get(d.id), isEditedDefault: true };
      }
      return normalizeQuote(d);
    });

    return [...extraCustom, ...mergedDefaults];
  }

  HG.Quotes = {
    BOOK_OPTIONS,
    BOOK_DEFAULT_AUTHORS,
    DEFAULT_QUOTES,
    inferBook,
    normalizeQuote,
    mergeQuotes
  };
})(window);
