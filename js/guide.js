/* =========================================================
   js/guide.js — 有能な通訳ガイドの「意外な視点」英会話 & 詳細解説 + 日英対訳まとめ
   - 違う角度からの解釈で「なるほど、くすっ」と笑える知的回答集（全8シーン）
   - 各シーン8語（計64語）の重要単語・熟語解説 ＋ 計24件の構文・文法解説
   - 既存記事・ガイド・用語メモから「日本語・英語の両方が確実にある」対訳ペアのみ抽出
   ========================================================= */
(function (global) {
  const MR = (global.MorningReader = global.MorningReader || {});

  const DEFAULT_GUIDE_ITEMS = [
    {
      id: "guide-trains",
      tag: "交通・時間",
      questionEn: "Why are Japanese trains always so remarkably punctual?",
      questionJa: "日本の電車って、どうしていつも驚くほど時間通りなんですか？",
      answerEn:
        "People often assume it's because Japanese culture is obsessed with strict rules. Actually, I think it's the opposite—we just can't stand the quiet awkwardness of making someone wait. Punctual trains aren't about perfectionism; they are a nationwide teamwork project designed to spare millions of people from having to apologize every morning.",
      answerJa:
        "よく『日本は厳しいルールにこだわる文化だから』と思われがちですが、実は逆なんです。私たちはただ『誰かを待たせてしまうときの、あの静かな気まずさ』に耐えられないだけなんですよ。時間通りの電車は完璧主義の産物ではなく、毎朝何百万人もの人が謝らなくて済むように考え出された、全国規模の『気まずさ回避チームワーク』なんです。",
      vocab: [
        {
          en: "remarkably",
          ja: "驚くほど、際立って",
          detail: "very の上品な言い換え。remarkably punctual で「驚くほど時間通り」。"
        },
        {
          en: "punctual",
          ja: "時間厳守の、時間通りの",
          detail: "人や電車が「遅れない」ことを一語で表す重要形容詞（名詞は punctuality）。"
        },
        {
          en: "assume",
          ja: "（証拠なしに）〜だと思い込む、決めつける",
          detail: "People often assume ~ で「よく〜と思われがちですが」と先入観を切り出す定番動詞。"
        },
        {
          en: "be obsessed with ~",
          ja: "〜に取り憑かれている、〜に異常にこだわる",
          detail: "「好き」より強く、頭から離れないニュアンス。軽い自虐にも使いやすい表現です。"
        },
        {
          en: "can't stand ~",
          ja: "〜に耐えられない、大嫌いだ",
          detail: "会話で超頻出。「怒る」よりも「もう無理、居心地が悪くて耐えられない」感覚が出ます。"
        },
        {
          en: "quiet awkwardness",
          ja: "静かな気まずさ、居心地の悪さ",
          detail: "awkward（気まずい・ぎこちない）の名詞形。怒鳴られる怖さではなく、日本的な無言の気まずさにぴったり。"
        },
        {
          en: "perfectionism",
          ja: "完璧主義",
          detail: "perfect → perfection → perfectionism。文化論でよく登場する抽象名詞です。"
        },
        {
          en: "spare A from B",
          ja: "AにB（嫌なこと・手間）をさせずに済ませる、免れさせる",
          detail: "とても上品で便利な動詞。spare millions of people from having to apologize =「何百万人もの人が謝らずに済むようにする」。"
        }
      ],
      grammar: [
        {
          pattern: "not about A; they are about B（AではなくBの問題だ）",
          detail: "相手の先入観（perfectionism）を優しく否定し、自分の意外な解釈（teamwork to avoid apologizing）を際立たせる定番のリフレーミング構文です。"
        },
        {
          pattern: "過去分詞の後置修飾：a project designed to ~",
          detail: "「〜するように設計されたプロジェクト」。関係代名詞 which is を省くことで、会話でもスピーディで知的な響きになります。"
        },
        {
          pattern: "前置詞 + 動名詞：from having to apologize",
          detail: "前置詞 from の後ろなので have to（〜しなければならない）が having to に変化。「謝らざるを得ない状況から免れる」という意味になります。"
        }
      ],
      tip: "「People often assume A. Actually, I think it's the opposite—」の型を使うと、どんなステレオタイプも知的な『意外な解釈』へ鮮やかにひっくり返せます。"
    },
    {
      id: "guide-trash",
      tag: "街・マナー",
      questionEn: "Why are there hardly any trash cans on the street, yet the city stays so clean?",
      questionJa: "通りにゴミ箱がほとんどないのに、どうして街がこんなにきれいなままなんですか？",
      answerEn:
        "It's not that Japan has somehow abolished littering through magic—it's that we quietly outsourced public trash cans to everyone's personal bags. Growing up cleaning our own school classrooms leaves you with a subtle habit: you stop expecting an invisible stranger to pick up after you. So the most reliable trash can in Tokyo is usually the pocket you brought with you.",
      answerJa:
        "日本が魔法でポイ捨てを根絶したわけではなく、公共のゴミ箱を『みんなの個人カバンにそっと外注した』だけなんです。子どもの頃から自分たちで教室を掃除して育つと、ある微妙な習慣が身につきます——『見えない誰かが自分の後始末をしてくれるはず』と思わなくなるんです。だから東京で一番信用できるゴミ箱は、たいてい自分が持ってきたポケットなんですよ。",
      vocab: [
        {
          en: "hardly any ~",
          ja: "ほとんど〜がない",
          detail: "not any（全くない）より自然で控えめな否定。「ゼロではないけど滅多に見かけない」ときに使います。"
        },
        {
          en: "somehow",
          ja: "どういうわけか、なぜかうまく",
          detail: "「魔法みたいにどういうわけか」と少しとぼけたニュアンスを添える副詞。"
        },
        {
          en: "abolish",
          ja: "（制度や悪習を）廃止する、根絶する",
          detail: "本来は法律や制度に使う硬めの動詞。ポイ捨てに使うことで知的なユーモアが出ます。"
        },
        {
          en: "litter / littering",
          ja: "ポイ捨てする／ポイ捨て（動名詞）",
          detail: "No littering（ポイ捨て禁止）など看板でもよく見る重要語。"
        },
        {
          en: "outsource A to B",
          ja: "AをBに外注する、外部委託する",
          detail: "ビジネス用語をあえて「ゴミ持ち帰り」に使うことで、くすっと来る意外性が生まれます。"
        },
        {
          en: "subtle",
          ja: "微妙な、さりげない、言葉にしにくい",
          detail: "発音注意：b は発音せず「サトル」。文化の細かいニュアンスを語る必須単語です。"
        },
        {
          en: "pick up after someone",
          ja: "（誰かの）散らかしたものを片付ける、後始末をする",
          detail: "pick up（拾う）＋ after（〜のあとを）。「誰かが片付けてくれるだろう」という甘えを表現できます。"
        },
        {
          en: "reliable",
          ja: "頼りになる、信頼できる",
          detail: "rely on（頼る）の形容詞形。the most reliable trash can =「一番アテになるゴミ箱」。"
        }
      ],
      grammar: [
        {
          pattern: "It's not that A — it's that B（Aというわけではなく、Bなのだ）",
          detail: "「〜ということではなく、実のところは〜」と論理的に視点を切り替える、中上級者御用達の強調構文です。"
        },
        {
          pattern: "無生物主語 + leave O with ~（〜がOに〜という状態を残す）",
          detail: "Growing up cleaning... leaves you with a subtle habit.「掃除して育つ経験が、あなたに微妙な習慣を残す」。日本語の「〜すると…が身につく」を英語らしく言う名構文です。"
        },
        {
          pattern: "stop + 動名詞（〜するのをやめる）",
          detail: "stop expecting =「期待しなくなる」。stop to expect（期待するために立ち止まる）との違いに注意！"
        }
      ],
      tip: "ビジネス用語（outsource）を日常文化に当てはめると、大げさなジョークを使わなくても「たしかに！」と笑ってもらえます。"
    },
    {
      id: "guide-shrine-temple",
      tag: "文化・宗教",
      questionEn: "Most Japanese visit both Shinto shrines and Buddhist temples, right? Doesn't that feel contradictory?",
      questionJa: "日本の人は神社にもお寺にも両方行きますよね？矛盾している感じはしないんですか？",
      answerEn:
        "To us, it feels less like a contradiction and more like seeing different medical specialists. Shinto shrines handle life's bright beginnings—birth, New Year's, good fortune—while Buddhist temples gently take care of reflection and farewells. We even celebrate Christmas with cake, so you could say Japanese people aren't non-religious; we just subscribe to every spiritual plan at once.",
      answerJa:
        "私たちにとっては矛盾というより、『症状ごとに専門医を使い分ける感覚』に近いんです。神社は誕生・お正月・幸運といった人生の明るい始まりを担当し、お寺は内省や旅立ちを静かに引き受けてくれる。クリスマスにはケーキまで食べるので、日本人は無宗教なのではなく、言ってみれば『あらゆるスピリチュアルのサブスクを全部契約している』状態なんですよ。",
      vocab: [
        {
          en: "contradictory / contradiction",
          ja: "矛盾している（形容詞）／矛盾（名詞）",
          detail: "議論や文化の違いを説明するときに頻出。contradict（矛盾する）とセットで覚えると強力です。"
        },
        {
          en: "specialist",
          ja: "専門医、専門家",
          detail: "medical specialist で「専門医」。内科と外科を使い分ける感覚が英語圏の人にも一瞬で伝わります。"
        },
        {
          en: "handle",
          ja: "〜を担当する、うまく扱う・さばく",
          detail: "「役割を受け持つ」ときの軽快な動詞。Shrines handle ~ で「神社は〜担当」。"
        },
        {
          en: "good fortune",
          ja: "幸運、縁起の良さ",
          detail: "luck より少し格調高く、神社のご利益や開運にぴったりな表現です。"
        },
        {
          en: "reflection",
          ja: "内省、静かに自分を見つめ直すこと（本来は「反射」）",
          detail: "鏡に映すイメージから「静かに振り返ること」。お寺の落ち着いた空気を表す美しい単語です。"
        },
        {
          en: "farewell",
          ja: "別れ、見送り、旅立ち",
          detail: "goodbye より重みと品があり、お葬式や人生の節目の別れを穏やかに表現できます。"
        },
        {
          en: "subscribe to ~",
          ja: "〜のサブスクに加入する／（考え方に）賛同する",
          detail: "「サブスク契約」と「信条を受け入れる」のダブルミーニング。英語ネイティブほどニヤッとする知的表現です。"
        },
        {
          en: "at once",
          ja: "一度に、同時に",
          detail: "all at once で「全部いっぺんに」。文末に置くとリズムよく締まります。"
        }
      ],
      grammar: [
        {
          pattern: "feel less like A and more like B（AというよりむしろBのように感じる）",
          detail: "「矛盾ではなく専門医の使い分け」のように、相手の枠組みを穏やかに書き換える最強の比較構文です。"
        },
        {
          pattern: "接続詞 while（〜である一方）",
          detail: "Shrines handle X, while temples take care of Y. 対比を1文にスマートに収める定番の形。時間（〜の間）ではなく対比の while です。"
        },
        {
          pattern: "you could say (that) ~（いわば〜とも言えますね）",
          detail: "直訳ではなく「例えて言うなら」とワンクッション置くことで、ユーモアある比喩を上品に切り出せます。"
        }
      ],
      tip: "subscribe to には「サブスク契約する」と「（思想を）信奉する」の2つの意味があるため、宗教の話題で使うと絶妙な知性が光ります。"
    },
    {
      id: "guide-tipping",
      tag: "マナー・食事",
      questionEn: "Why is there no tipping in Japan? Don't servers appreciate extra recognition?",
      questionJa: "どうして日本にはチップがないんですか？店員さんは追加の評価をもらえたら嬉しくないんですか？",
      answerEn:
        "Actually, tipping can accidentally send the wrong message here. In Japan, attentive service is treated as the baseline of professional pride rather than a bonus you unlock with cash. So if you hand someone extra money, it can quietly imply that their normal standard wasn't already worth their best effort. A genuine 'Gochisousama'—thank you for the meal—lands much better than bills on the table.",
      answerJa:
        "実は日本では、チップがうっかり逆のメッセージになってしまうことがあるんです。きめ細やかな接客は『お金で解除するボーナス』ではなく、プロとしての誇りの基本ラインと考えられています。だから余分にお金を渡すと、『普段の値段では本気を出していない』と暗に言われたように感じて戸惑うことがあるんです。テーブルに紙幣を置くより、心のこもった『ごちそうさま』の方がずっとまっすぐ届きますよ。",
      vocab: [
        {
          en: "recognition",
          ja: "評価、感謝のしるし、認められること",
          detail: "recognize（認める）の名詞形。チップを単なるお金ではなく「感謝・評価」と言い換えた洗練語彙。"
        },
        {
          en: "accidentally",
          ja: "うっかり、意図せず",
          detail: "「悪気はないのに結果的にそうなってしまう」を柔らかく伝える副詞。相手を責めずに説明できます。"
        },
        {
          en: "attentive",
          ja: "気配りの行き届いた、よく注意を払っている",
          detail: "日本の接客（おもてなし）を説明するときの切り札単語。kind や nice よりプロらしい響きになります。"
        },
        {
          en: "baseline",
          ja: "基準線、最低限の標準ライン",
          detail: "「特別な加点」ではなく「当たり前の出発点」というニュアンスが一語で伝わります。"
        },
        {
          en: "unlock",
          ja: "（鍵や特典を）解除する、解放する",
          detail: "a bonus you unlock with cash で「課金して解放する特典」のような現代的比喩になります。"
        },
        {
          en: "imply",
          ja: "（言葉にせず）暗に意味する、ほのめかす",
          detail: "直接言ったわけじゃないのに「そういう意味に受け取られてしまう」を表す重要動詞。"
        },
        {
          en: "genuine",
          ja: "心からの、本物の、偽りのない",
          detail: "発音注意：「ジェニュイン」。a genuine thank you で「心のこもったありがとう」。"
        },
        {
          en: "land well / land better",
          ja: "（言葉や気持ちが）相手の心にうまく届く、好評を得る",
          detail: "「着地する」から転じて「意図通りに伝わる」。That joke didn't land.（その冗談は滑った）も定番。"
        }
      ],
      grammar: [
        {
          pattern: "be treated as A rather than B（BというよりAとして扱われる）",
          detail: "A rather than B は「BではなくむしろA」。価値観の優先順位をクリアに対比できる重要表現です。"
        },
        {
          pattern: "関係代名詞の省略：a bonus (that) you unlock with cash",
          detail: "「現金で解放するボーナス」。ゲームの課金アイテムのような比喩を関係代名詞節でサラッと挟んでいます。"
        },
        {
          pattern: "be worth + 名詞 / 動名詞（〜の価値がある）",
          detail: "worth their best effort =「全力を尽くす価値がある」。be worth trying（試す価値がある）など応用範囲が広い構文です。"
        }
      ],
      tip: "「チップは失礼だからダメ」とルールで縛るより、「なぜ戸惑うのか（プロ意識の前提が違う）」を別角度から語ると、相手も深く納得します。"
    },
    {
      id: "guide-ramen",
      tag: "グルメ",
      questionEn: "Why is slurping noodles polite in Japan when it's bad manners almost everywhere else?",
      questionJa: "世界中のほとんどでマナー違反なのに、どうして日本では麺をすするのが礼儀いいんですか？",
      answerEn:
        "Because in Japan, a bowl of ramen isn't treated as a leisurely dinner—it's more like a race against physics. The noodles start softening the second they hit the broth, and the soup is served near boiling. Slurping is essentially a built-in cooling system that lets you inhale the aroma and finish the noodles at their peak before gravity and heat win.",
      answerJa:
        "日本ではラーメン一杯を『ゆったり楽しむディナー』ではなく、いわば『物理法則との競争』だと見ているからです。麺はスープに入った瞬間から伸び始めますし、スープは沸騰寸前で出てきます。すする音はマナー云々というより、熱と重力に負ける前に、香りごと一気に吸い込んで麺が一番美味しい瞬間に食べ切るための『内蔵型の冷却装置』なんですよ。",
      vocab: [
        {
          en: "slurp",
          ja: "（麺やスープを）音を立ててすする",
          detail: "ラーメン・そば・うどんを語るときに必ず出る動詞。音そのものの響きからできた語です。"
        },
        {
          en: "leisurely",
          ja: "ゆったりとした、急がない（形容詞・副詞）",
          detail: "-ly が付いていますが形容詞としても使えます（a leisurely dinner = ゆったりした夕食）。"
        },
        {
          en: "physics",
          ja: "物理学、物理法則",
          detail: "s が付きますが単数扱い。食文化を a race against physics（物理との競争）と呼ぶ知的なズラし。"
        },
        {
          en: "broth",
          ja: "だし、スープ（特に煮出した旨味スープ）",
          detail: "ramen soup よりも料理通っぽい自然な単語。dashi broth のようにも使います。"
        },
        {
          en: "essentially",
          ja: "本質的には、要するに、突き詰めると",
          detail: "意外な定義を言い切るとき（Slurping is essentially...）に挟むと説得力とユーモアが出ます。"
        },
        {
          en: "built-in",
          ja: "内蔵型の、組み込み式の",
          detail: "家電の言葉を人間の口の動きに当てた「内蔵型の冷却装置（a built-in cooling system）」が効いています。"
        },
        {
          en: "inhale",
          ja: "（香り・空気を）吸い込む",
          detail: "対義語は exhale（吐き出す）。smell より「一気に鼻と口から取り込む」臨場感が出ます。"
        },
        {
          en: "gravity",
          ja: "重力（比喩的に「重大さ」）",
          detail: "before gravity and heat win =「重力（麺がダレる力）と熱に負ける前に」。"
        }
      ],
      grammar: [
        {
          pattern: "the second + S + V（〜した瞬間に）",
          detail: "as soon as の口語的で生き生きした言い換え。the second they hit the broth =「スープに触れたその瞬間に」。"
        },
        {
          pattern: "関係代名詞 + 使役動詞：that lets you inhale ~",
          detail: "「あなたに〜させてくれる冷却装置」。無生物主語 + let + 人 + 動詞の原形は、道具や仕組みを説明する万能パターンです。"
        },
        {
          pattern: "at one's peak（最盛期に、一番良い状態で）",
          detail: "finish the noodles at their peak =「麺が最高のコンディションのうちに食べ終える」。食べ物にも人にも使えます。"
        }
      ],
      tip: "「マナーの話」をいきなり「物理法則との競争（a race against physics）」という理系の角度へズラすことで、静かにくすっと笑える知的な回答になります。"
    },
    {
      id: "guide-vending",
      tag: "街・日常",
      questionEn: "Why does Japan have vending machines in the middle of quiet residential streets?",
      questionJa: "どうして日本は静かな住宅街の真ん中にまで自動販売機があるんですか？",
      answerEn:
        "People usually credit our love of convenience, which is true—but I suspect it's also about social energy. Sometimes you just want a warm drink without having to perform a polite two-minute interaction with a cashier. In a way, a vending machine is Japan's most introverted host: always awake, always polite, and never expecting small talk.",
      answerJa:
        "たいていは『便利さへのこだわり』と言われますし、それも本当です。ただ、私は『人付き合いのエネルギー節約』の面もあると思うんです。時には、レジの店員さんと2分間ていねいなやり取りをする気力すら使わず、ただ温かい飲み物だけが欲しい夜もありますよね。ある意味、自販機は日本で一番内向的なホストなんです——24時間起きていて、いつも丁寧で、世間話を一切求めてこないんですから。",
      vocab: [
        {
          en: "residential",
          ja: "住宅街の、居住用の",
          detail: "residential area / street で「住宅街」。観光地（commercial / tourist area）との対比に使います。"
        },
        {
          en: "credit A (for B)",
          ja: "（理由や成果を）Aのおかげだと考える",
          detail: "動詞の credit は中上級者の証。People credit our love of convenience =「みんな便利さ好きのおかげだと言う」。"
        },
        {
          en: "suspect (that) ~",
          ja: "（確証はないが）実は〜ではないかと思う・踏んでいる",
          detail: "think より「こっそり本音を見抜いている」ようなウィットのある響きになります。"
        },
        {
          en: "social energy",
          ja: "人付き合いに使う気力・社交エネルギー",
          detail: "現代英語で超よく使われる表現。My social energy is at zero.（もう人と話す気力がゼロ）のように使えます。"
        },
        {
          en: "perform (an interaction)",
          ja: "（礼儀ややり取りを）きちんとこなす・演じる",
          detail: "ただ「話す」ではなく「社会的な礼儀をちゃんと演じる」労力をさりげなく表現する動詞選択です。"
        },
        {
          en: "interaction",
          ja: "やり取り、対人コミュニケーション",
          detail: "conversation（会話）より広く、レジでの挨拶や会計のやり取り全般を指せます。"
        },
        {
          en: "introverted",
          ja: "内向的な（対義語：extroverted 外向的な）",
          detail: "自販機を「日本で最も内向的なホスト」と呼ぶことで、日本人なら思わず頷いてしまう意外性が生まれます。"
        },
        {
          en: "small talk",
          ja: "ちょっとした世間話、当たり障りのない雑談",
          detail: "海外のレジ定番の How's your day going? のような軽い世間話を指します。"
        }
      ],
      grammar: [
        {
          pattern: "非制限用法の which：..., which is true",
          detail: "前の文全体を受けて「それは確かに本当なのですが」と柔らかく肯定してから、本音（but I suspect...）へ繋ぐ洗練された流れです。"
        },
        {
          pattern: "without having to + 動詞（〜しなくて済んだ状態で）",
          detail: "without performing（せずに）に have to を足すことで「義務として〜をこなさなくて済む」という解放感が出ます。"
        },
        {
          pattern: "in a way（ある意味では、見方によっては）",
          detail: "ユニークな比喩を言う直前に添えると、「ちょっと変わった見方だけどね」と知的な余白を作れます。"
        }
      ],
      tip: "「便利だから」という当たり前の理由を一度認めて（which is true）から、「人付き合いエネルギーの節約」という心理的な角度へズラすと、共感度が跳ね上がります。"
    },
    {
      id: "guide-bowing",
      tag: "マナー・挨拶",
      questionEn: "Why do Japanese people keep bowing back and forth several times when saying goodbye?",
      questionJa: "日本の人は別れ際に、どうして何回も向かい合ってお辞儀をし続けるんですか？",
      answerEn:
        "If you watch closely, it's actually a very polite game of chicken—except nobody wants to win. Bowing works like emotional bubble wrap: it softens interactions and quietly signals, 'I respect your space.' When two people bow back and forth, they're silently negotiating who gets to look slightly humbler, until both sides agree it's safe to walk away.",
      answerJa:
        "よく観察すると、あれは実はとても上品な『我慢比べ（チキンレース）』なんです——しかも誰も勝ちたくないタイプの。お辞儀は人間関係の『プチプチ（緩衝材）』みたいなもので、やり取りの角を取り、『あなたを尊重しています』と無言で伝えます。2人が交互にお辞儀をし続けるのは、お互い『いや、私の方が少しだけ謙虚でいたいです』と無言で交渉して、やっと安心して立ち去れる着地点を探しているんですよ。",
      vocab: [
        {
          en: "back and forth",
          ja: "行ったり来たり、交互に繰り返して",
          detail: "bow back and forth で「お互いにペコペコやり合う」様子が目に浮かびます。"
        },
        {
          en: "game of chicken",
          ja: "チキンレース、度胸試し・我慢比べ",
          detail: "先に引いた方が負けのゲーム。「誰も勝ちたくないチキンレース」という逆転の発想がくすっと来ます。"
        },
        {
          en: "bubble wrap",
          ja: "緩衝材のプチプチ",
          detail: "emotional bubble wrap =「心の緩衝材」。堅苦しい礼儀作法を身近な日用品に例える絶妙な表現。"
        },
        {
          en: "soften",
          ja: "（角や印象を）和らげる、柔らかくする",
          detail: "soft + -en（〜にする）。soften the blow（衝撃を和らげる）などビジネスでも大活躍。"
        },
        {
          en: "signal",
          ja: "（無言で）合図する、〜であることを示す",
          detail: "say より「言葉に出さず態度で示す」ニュアンス。日本文化の説明に欠かせません。"
        },
        {
          en: "silently",
          ja: "無言で、静かに",
          detail: "silently negotiating（無言で交渉している）と動詞と組み合わせると情景が鮮明になります。"
        },
        {
          en: "negotiate",
          ja: "交渉する、折り合いをつける",
          detail: "お辞儀の譲り合いを「交渉」と捉え直すのが、知的ユーモアのコツです。"
        },
        {
          en: "humble / humbler",
          ja: "謙虚な、控えめな（比較級 humbler）",
          detail: "modest と並ぶ日本文化解説の必須単語。slightly humbler =「ほんの少しだけ謙虚」。"
        }
      ],
      grammar: [
        {
          pattern: "接続詞 except (that) ~（ただし〜という点を除いて）",
          detail: "「チキンレースです——ただし誰も勝ちたくない点を除いて」。オチやひねりを最後にサラッと付け足す絶品の構文です。"
        },
        {
          pattern: "get to + 動詞（〜する立場・機会を得る）",
          detail: "who gets to look slightly humbler =「どちらがほんの少し謙虚なポジションを取れるか」。譲り合いの微妙なニュアンスが出ます。"
        },
        {
          pattern: "形式主語 it：it's safe to walk away",
          detail: "「立ち去っても大丈夫（失礼にならない）」。it's + 形容詞 + to不定詞の自然な応用です。"
        }
      ],
      tip: "お辞儀を「礼儀正しさ」ではなく「誰も勝ちたくない交渉ゲーム」「心のプチプチ」と別角度から言語化すると、日本人でも『たしかに！』と笑える視点になります。"
    },
    {
      id: "guide-onsen-tattoo",
      tag: "温泉・配慮",
      questionEn: "Why do some hot springs still refuse people with small, harmless tattoos?",
      questionJa: "小さくて無害なタトゥーなのに、どうして今でも断られる温泉があるんですか？",
      answerEn:
        "It's rarely about the guest—it's mostly about an outdated piece of visual shorthand. For decades, tattoos in Japan served as a kind of unofficial uniform for the underworld, so bathhouse owners aren't afraid of your artwork; they're trying to prevent older regulars from suddenly tensing up in a place meant for total relaxation. Thankfully, attitudes are shifting, and I've already picked out a few tattoo-friendly baths and private onsens where nobody has to overthink it.",
      answerJa:
        "お客様ご本人の問題であることはほとんどなくて、時代遅れになった『視覚的な記号』の名残なんです。何十年もの間、日本ではタトゥーが裏社会の非公式なユニフォームのような意味を背負ってしまったので、温泉側もあなたのアートを怖がっているわけではありません。完全にリラックスするための場所で、ご年配の常連さんが急に身構えてしまう空気を避けたいだけなんです。ありがたいことに価値観は変わりつつありますし、誰も気を遣わずに済むタトゥーOKの温泉や貸切風呂をもういくつか選んでありますよ。",
      vocab: [
        {
          en: "harmless",
          ja: "無害な、害のない",
          detail: "harm（害）+ -less（ない）。a small, harmless tattoo で「小さくて無害なタトゥー」。"
        },
        {
          en: "outdated",
          ja: "時代遅れの、古くなった",
          detail: "old より「今の時代にはもう合っていない」というニュアンスが明確に伝わります。"
        },
        {
          en: "visual shorthand",
          ja: "視覚的な記号・合図（一目で連想させる省略表現）",
          detail: "shorthand は本来「速記」。「タトゥー＝怖い人」という短絡的連想を中立的かつ知的に言い表せます。"
        },
        {
          en: "unofficial",
          ja: "非公式の、暗黙の",
          detail: "unofficial uniform =「非公式のユニフォーム」。硬くなりすぎず背景を伝えられます。"
        },
        {
          en: "the underworld",
          ja: "裏社会、暗黒街",
          detail: "直接的な組織名を出さず、ニュースやドキュメンタリー調に品よく表現できる語彙です。"
        },
        {
          en: "tense up",
          ja: "（緊張で）体がこわばる、身構える",
          detail: "温泉の「リラックス」と正反対の状態を一言で表すイディオム。"
        },
        {
          en: "attitude / shift",
          ja: "態度・価値観／（じわじわ）変化する",
          detail: "attitudes are shifting =「世間の見方や価値観が変わりつつある」。社会変化を語る定番フレーズ。"
        },
        {
          en: "overthink",
          ja: "考えすぎる、余計に気を遣いすぎる",
          detail: "where nobody has to overthink it =「誰も余計に気を揉まずに済む場所」。現代的で優しい締め方です。"
        }
      ],
      grammar: [
        {
          pattern: "serve as ~（〜の役割を果たす、〜として機能する）",
          detail: "served as a kind of unofficial uniform =「いわば非公式な制服の役割を果たしていた」。歴史的背景を客観的に語る定番動詞です。"
        },
        {
          pattern: "prevent A from ~ing（Aが〜するのを防ぐ）",
          detail: "prevent older regulars from suddenly tensing up =「年配の常連客が急に緊張してしまうのを防ぐ」。入試でも実務でも超重要な構文です。"
        },
        {
          pattern: "過去分詞の形容詞用法：a place meant for ~",
          detail: "be meant for（〜のためのものだ）の過去分詞。a place meant for total relaxation =「完全にリラックスするための場所」。"
        }
      ],
      tip: "デリケートな話題では「ルールだから」と突き放さず、「店の人もお客さん自身を嫌っているわけではなく『場の空気』を守ろうとしている」と構造を冷静に解きほぐすと、深い信頼を得られます。"
    }
  ];

  /* ----- 記事内の英文から重要語彙・構文を自動検出する内蔵ミニ辞典 ----- */
  const AUTO_GLOSSARY = [
    { re: /\bin terms of\b/i, en: "in terms of ~", ja: "〜の観点から、〜の点では", type: "grammar", detail: "話題の切り口を指定する超頻出の重要熟語。" },
    { re: /\brather than\b/i, en: "A rather than B", ja: "BというよりむしろA", type: "grammar", detail: "2つの要素を対比して優先側を強調する構文。" },
    { re: /\binstead of\b/i, en: "instead of ~", ja: "〜の代わりに", type: "grammar", detail: "後ろに名詞または動名詞（~ing）を取ります。" },
    { re: /\beven though\b/i, en: "even though S + V", ja: "たとえ〜だとしても、〜にもかかわらず", type: "grammar", detail: "事実を受け入れつつ逆接へつなぐ接続詞。" },
    { re: /\bdespite\b/i, en: "despite + 名詞", ja: "〜にもかかわらず", type: "grammar", detail: "although と違い、後ろは文ではなく名詞・動名詞を取ります（of は不要）。" },
    { re: /\balthough\b/i, en: "although S + V", ja: "〜だけれども", type: "grammar", detail: "譲歩の接続詞。後ろに主語＋動詞の文が来ます。" },
    { re: /\bregardless of\b/i, en: "regardless of ~", ja: "〜に関係なく、〜を問わず", type: "grammar", detail: "条件に左右されないことを表すフォーマル表現。" },
    { re: /\bin order to\b/i, en: "in order to + 動詞", ja: "〜するために（目的）", type: "grammar", detail: "to不定詞の目的用法を明確にする表現。" },
    { re: /\bas a result\b/i, en: "as a result (of ~)", ja: "（〜の）結果として", type: "grammar", detail: "原因から結果へつなぐ論理マーカー。" },
    { re: /\bdue to\b/i, en: "due to ~", ja: "〜が原因で、〜のおかげで", type: "grammar", detail: "because of よりやや硬く、ニュースやビジネスで頻出。" },
    { re: /\baccording to\b/i, en: "according to ~", ja: "〜によると", type: "grammar", detail: "情報源や統計を引用する定番表現。" },
    { re: /\bcompared to\b|\bcompared with\b/i, en: "compared to / with ~", ja: "〜と比べて", type: "grammar", detail: "分詞構文が慣用化した比較表現。" },
    { re: /\btend to\b/i, en: "tend to + 動詞", ja: "〜する傾向がある", type: "grammar", detail: "断定を避けて一般傾向を述べる上品な構文。" },
    { re: /\bused to\b/i, en: "used to + 動詞", ja: "以前はよく〜したものだ", type: "grammar", detail: "過去と現在の対比（今は違う）を含みます。" },
    { re: /\bbe supposed to\b/i, en: "be supposed to + 動詞", ja: "〜することになっている、〜すべきだ", type: "grammar", detail: "ルール・予定・期待を表す超重要表現。" },
    { re: /\bend up\b/i, en: "end up ~ing", ja: "結局〜することになる", type: "grammar", detail: "予想外の結末や成り行きを表す頻出熟語。" },
    { re: /\bturn out\b/i, en: "turn out (to be) ~", ja: "〜だと判明する、結局〜になる", type: "grammar", detail: "結果的に分かった事実を伝える構文。" },
    { re: /\bmake sure\b/i, en: "make sure (that) ~", ja: "必ず〜するようにする、確認する", type: "grammar", detail: "会話・実務ともに必須の表現。" },
    { re: /\bdesigned to\b/i, en: "be designed to + 動詞", ja: "〜するように設計されている", type: "grammar", detail: "AI・製品・制度の目的を説明するニュース定番構文。" },
    { re: /\bwhether\b/i, en: "whether A or B", ja: "AかBかどうか／AであれBであれ", type: "grammar", detail: "if よりフォーマルで、主語の位置にも置ける接続詞。" },
    { re: /\bmeanwhile\b/i, en: "meanwhile", ja: "その一方で、同時に", type: "vocab", detail: "別の動きや対比を切り出すニュース頻出副詞。" },
    { re: /\bhowever\b/i, en: "however", ja: "しかしながら、一方で", type: "vocab", detail: "文頭・文中で逆接を示す重要副詞。" },
    { re: /\btherefore\b/i, en: "therefore", ja: "したがって、それゆえに", type: "vocab", detail: "論理的な結論を導くフォーマルな副詞。" },
    { re: /\bsignificantly\b/i, en: "significantly", ja: "大幅に、著しく", type: "vocab", detail: "a lot の知的・ビジネス版（significant = 重要な・大きな）。" },
    { re: /\bcrucial\b/i, en: "crucial", ja: "極めて重要な、決定的な", type: "vocab", detail: "important よりずっと切迫感・決定打の重みがある語。" },
    { re: /\befficient\b|\befficiency\b/i, en: "efficient / efficiency", ja: "効率的な／効率性", type: "vocab", detail: "AI・生産性ニュースの最重要語彙。" },
    { re: /\binevitable\b/i, en: "inevitable", ja: "避けられない、必然の", type: "vocab", detail: "技術トレンドなどを語るときに頻出する上級語彙。" },
    { re: /\bsustainable\b/i, en: "sustainable", ja: "持続可能な", type: "vocab", detail: "sustain（維持する）+ -able。" },
    { re: /\bperspective\b/i, en: "perspective", ja: "視点、ものの見方", type: "vocab", detail: "from a different perspective =「別の視点から」。" },
    { re: /\bcontext\b/i, en: "context", ja: "文脈、背景状況", type: "vocab", detail: "AIのコンテキストにも日常の「前後の文脈」にも必須。" },
    { re: /\bapproach\b/i, en: "approach", ja: "取り組み方、アプローチ、近づく", type: "vocab", detail: "名詞・動詞どちらも頻出。" },
    { re: /\bimpact\b/i, en: "impact", ja: "影響、衝撃（を与える）", type: "vocab", detail: "have an impact on ~ =「〜に影響を与える」。" },
    { re: /\bassume\b/i, en: "assume", ja: "〜だと思い込む、前提とする", type: "vocab", detail: "根拠なく仮定・決めつけをするニュアンス。" },
    { re: /\bimply\b|\bimplies\b/i, en: "imply", ja: "暗に意味する、ほのめかす", type: "vocab", detail: "言葉にせず間接的に示す重要動詞。" },
    { re: /\bshift\b|\bshifting\b/i, en: "shift", ja: "移行する、変化（する）", type: "vocab", detail: "shift from A to B =「AからBへ移行する」。" },
    { re: /\benable\b|\benables\b/i, en: "enable A to do", ja: "Aが〜できるようにする", type: "grammar", detail: "無生物主語でよく使われる（AI enables us to...）。" },
    { re: /\bensure\b|\bensures\b/i, en: "ensure", ja: "〜を確実にする、保証する", type: "vocab", detail: "make sure のフォーマル版。" },
    { re: /\brequire\b|\brequires\b/i, en: "require", ja: "〜を必要とする、要求する", type: "vocab", detail: "need より客観的・フォーマルな動詞。" },
    { re: /\bdemonstrate\b/i, en: "demonstrate", ja: "実証する、はっきり示す", type: "vocab", detail: "show より証拠・実例を伴う説得力のある語。" },
    { re: /\benhance\b/i, en: "enhance", ja: "（質・価値を）高める、強化する", type: "vocab", detail: "improve より「すでに良いものをさらに磨く」感覚。" },
    { re: /\btransform\b/i, en: "transform", ja: "一変させる、大きく変革する", type: "vocab", detail: "change より構造ごと大きく変わるニュアンス。" },
    { re: /\badopt\b|\badoption\b/i, en: "adopt / adoption", ja: "採用する、導入する／導入", type: "vocab", detail: "adapt（適応する）とのスペル混同に注意！" },
    { re: /\bintegrate\b|\bintegration\b/i, en: "integrate", ja: "統合する、組み込む", type: "vocab", detail: "AIツールやシステムの連携記事で超頻出。" },
    { re: /\bleverage\b/i, en: "leverage", ja: "〜を最大限に活かす、てこ入れする", type: "vocab", detail: "use のビジネス上級表現。" },
    { re: /\bimplement\b/i, en: "implement", ja: "実装する、実行に移す", type: "vocab", detail: "計画や仕組みを現実の形にする動詞。" },
    { re: /\boptimize\b/i, en: "optimize", ja: "最適化する", type: "vocab", detail: "最も効率よい状態に整える。" },
    { re: /\brely on\b|\brelies on\b/i, en: "rely on ~", ja: "〜に頼る、依存する", type: "vocab", detail: "depend on より「信頼して任せる」ニュアンスも。" },
    { re: /\blead to\b|\bleads to\b/i, en: "lead to ~", ja: "〜につながる、〜を引き起こす", type: "vocab", detail: "因果関係をスッキリ表す必須熟語。" },
    { re: /\bdeal with\b/i, en: "deal with ~", ja: "〜に対処する、扱う", type: "vocab", detail: "問題や課題に向き合って処理する表現。" },
    { re: /\bfigure out\b/i, en: "figure out ~", ja: "〜を理解する、答えを見つけ出す", type: "vocab", detail: "考えて納得・解決する口語定番熟語。" },
    { re: /\bcome up with\b/i, en: "come up with ~", ja: "（アイデア・案を）思いつく", type: "vocab", detail: "会話・ビジネスともに超頻出。" },
    { re: /\btake advantage of\b/i, en: "take advantage of ~", ja: "〜をうまく活用する", type: "vocab", detail: "チャンスや仕組みを活かす定番熟語。" },
    { re: /\bkeep track of\b/i, en: "keep track of ~", ja: "〜を把握し続ける、記録して追う", type: "vocab", detail: "情報や進捗を見失わず追いかける表現。" },
    { re: /\bpoint out\b/i, en: "point out ~", ja: "〜を指摘する", type: "vocab", detail: "ニュースや議論で頻出の句動詞。" },
    { re: /\bbreak down\b/i, en: "break down ~", ja: "〜を分解する、わかりやすくかみ砕く", type: "vocab", detail: "複雑な話を小分けにして説明するときに使います。" }
  ];

  function detectAutoStudyNotes(enText) {
    const vocab = [];
    const grammar = [];
    const text = String(enText || "");
    for (const entry of AUTO_GLOSSARY) {
      if (entry.re.test(text)) {
        if (entry.type === "grammar") {
          grammar.push({ pattern: `${entry.en}（${entry.ja}）`, detail: entry.detail });
        } else {
          vocab.push({ en: entry.en, ja: entry.ja, detail: entry.detail });
        }
      }
    }
    return { vocab: vocab.slice(0, 6), grammar: grammar.slice(0, 4) };
  }

  /* ----- 厳密な言語判定（記号・見出しラベルだけの誤判定を完全防止） ----- */
  const LABEL_ONLY_JA_RE = /^(?:日本語訳?|和訳|訳|意味|意味・ニュアンス|解説|ポイント|文法|構文|メモ|出典|備考|英語|英訳|例文|表現|語彙|単語|熟語)[：:・\s]*$/;
  const HEADER_ONLY_EN_RE = /^(?:english|en|phrase|expression|term|word|sentence|example|original|translation|meaning|japanese|jp|note|notes|source)[：:\s]*$/i;
  const JA_STANDALONE_LABEL_RE = /^(?:>\s*)?(?:#{1,4}\s*)?(?:\*\*)?(?:日本語訳?|和訳|訳|意味)(?:\*\*)?[：:\s]*$/;
  const EN_STANDALONE_LABEL_RE = /^(?:>\s*)?(?:#{1,4}\s*)?(?:\*\*)?(?:英語|英訳|英文|例文|English|EN)(?:\*\*)?[：:\s]*$/i;
  const NOTE_STANDALONE_LABEL_RE = /^(?:>\s*)?(?:#{1,4}\s*)?(?:\*\*)?(?:解説|ポイント|文法|構文|単語|語彙|熟語|単語・解説|語彙・解説|文法・構文|コツ)(?:\*\*)?[：:\s]*$/;

  function countRealJapaneseChars(str) {
    const matches = String(str || "").match(/[\u3041-\u3096\u30a1-\u30fa\u4e00-\u9faf]/g);
    return matches ? matches.length : 0;
  }

  function hasRealJapanese(str) {
    const clean = String(str || "").trim();
    if (!clean || LABEL_ONLY_JA_RE.test(clean)) return false;
    return countRealJapaneseChars(clean) >= 2;
  }

  function countEnglishWords(str) {
    const matches = String(str || "").match(/[A-Za-z]{2,}/g);
    return matches ? matches.length : 0;
  }

  function hasEnglishWords(str) {
    return countEnglishWords(str) >= 1;
  }

  function isMostlyEnglish(str) {
    const clean = String(str || "").trim();
    if (!clean || HEADER_ONLY_EN_RE.test(clean)) return false;
    const enWords = countEnglishWords(clean);
    const jaChars = countRealJapaneseChars(clean);
    return enWords >= 1 && jaChars === 0;
  }

  function isValidBilingualPair(en, ja) {
    if (!en || !ja) return false;
    if (en === ja) return false;
    if (HEADER_ONLY_EN_RE.test(en) || LABEL_ONLY_JA_RE.test(ja)) return false;
    if (!isMostlyEnglish(en)) return false;
    const jaChars = countRealJapaneseChars(ja);
    const jaEnWords = countEnglishWords(ja);
    if (jaChars < 2) return false;
    if (jaEnWords >= 4 && jaChars < jaEnWords * 2) return false;
    if (ja === "（日本語訳未入力）" || ja === "（メモ未入力）") return false;
    return true;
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

  function nextNonEmptyIndex(lines, startIdx) {
    for (let j = startIdx; j < lines.length; j++) {
      if (lines[j].trim()) return j;
    }
    return -1;
  }

  function isTableSepLine(line) {
    return /^\|?[\s:-]+\|[\s|:-]+$/.test(String(line || "").trim());
  }

  /* ----- 既存記事から日本語・英語の対訳ペア＋直後の解説を厳密に抽出 ----- */
  function extractPairsFromArticle(article) {
    if (!article || article.id === "sample-1") return [];
    if (article.source === "guide" || article.source === "bilingual") return [];
    // 初期サンプルMarkdownから作成された記事も除外
    if (String(article.title || "").includes("（サンプル）")) return [];

    const pairs = [];
    const seen = new Set();
    const addPair = (en, ja, detail = "") => {
      const cleanEn = stripMarkdown(en);
      const cleanJa = stripMarkdown(ja);
      if (!isValidBilingualPair(cleanEn, cleanJa)) return;
      const key = `${cleanEn}__${cleanJa}`;
      if (seen.has(key)) return;
      seen.add(key);

      const auto = detectAutoStudyNotes(cleanEn);
      pairs.push({
        en: cleanEn,
        ja: cleanJa,
        detail: stripMarkdown(detail),
        vocab: auto.vocab,
        grammar: auto.grammar,
        sourceType: "article",
        sourceLabel: article.title || "保存した記事",
        articleId: article.id
      });
    };

    const lines = String(article.markdown || "").replace(/\r\n/g, "\n").split("\n");
    let pendingHeadingEn = "";

    // 直後に続く「解説・ポイント・単語」行を拾うヘルパー
    const collectFollowingNote = (startIdx) => {
      const idx = nextNonEmptyIndex(lines, startIdx);
      if (idx === -1) return { detail: "", nextIdx: startIdx - 1 };
      const line = lines[idx].trim();

      const inlineNote = line.match(/^(?:>\s*)?(?:\*\*)?(?:解説|ポイント|文法|構文|単語|語彙|コツ|ニュアンス)(?:\*\*)?[：:]\s*(.+)$/);
      if (inlineNote) {
        return { detail: inlineNote[1], nextIdx: idx };
      }

      if (NOTE_STANDALONE_LABEL_RE.test(line)) {
        const collected = [];
        let cursor = idx + 1;
        while (cursor < lines.length && collected.length < 4) {
          const t = lines[cursor].trim();
          if (!t) {
            if (collected.length > 0) break;
            cursor++;
            continue;
          }
          if (/^#{1,4}\s/.test(t) || /^---+$/.test(t)) break;
          if (JA_STANDALONE_LABEL_RE.test(t) || EN_STANDALONE_LABEL_RE.test(t)) break;
          collected.push(stripMarkdown(t));
          cursor++;
        }
        if (collected.length > 0) {
          return { detail: collected.join(" / "), nextIdx: cursor - 1 };
        }
      }
      return { detail: "", nextIdx: startIdx - 1 };
    };

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].trim();
      if (!raw) continue;

      // 1) Markdown テーブル行（ヘッダー行＝次行が区切り線ならスキップ！）
      if (raw.includes("|")) {
        if (isTableSepLine(raw)) continue;
        if (i + 1 < lines.length && isTableSepLine(lines[i + 1])) {
          i++; // ヘッダー行と区切り行を両方スキップ
          continue;
        }
        const cells = raw.replace(/^\||\|$/g, "").split("|").map((c) => stripMarkdown(c));
        if (cells.length >= 2) {
          const enCell = cells.find((c) => isMostlyEnglish(c));
          const jaCell = cells.find((c) => hasRealJapanese(c) && c !== enCell);
          const extraCell = cells.find((c) => c && c !== enCell && c !== jaCell && !LABEL_ONLY_JA_RE.test(c));
          if (enCell && jaCell) {
            addPair(enCell, jaCell, extraCell || "");
            continue;
          }
        }
        continue;
      }

      // 2) 「英語」「英文」単独ラベル行 → 次の非空行を英語として読む
      if (EN_STANDALONE_LABEL_RE.test(raw)) {
        const enIdx = nextNonEmptyIndex(lines, i + 1);
        if (enIdx !== -1) {
          const enCandidate = stripMarkdown(lines[enIdx]);
          if (isMostlyEnglish(enCandidate)) {
            const afterEn = nextNonEmptyIndex(lines, enIdx + 1);
            if (afterEn !== -1) {
              const afterLine = lines[afterEn].trim();
              if (JA_STANDALONE_LABEL_RE.test(afterLine)) {
                const jaIdx = nextNonEmptyIndex(lines, afterEn + 1);
                if (jaIdx !== -1 && hasRealJapanese(stripMarkdown(lines[jaIdx]))) {
                  const noteInfo = collectFollowingNote(jaIdx + 1);
                  addPair(enCandidate, lines[jaIdx], noteInfo.detail);
                  i = Math.max(jaIdx, noteInfo.nextIdx);
                  continue;
                }
              } else {
                const jaLab = afterLine.match(/^(?:>\s*)?(?:\*\*)?(?:日本語訳?|和訳|訳|意味)(?:\*\*)?[：:]\s*(.+)$/);
                if (jaLab && hasRealJapanese(stripMarkdown(jaLab[1]))) {
                  const noteInfo = collectFollowingNote(afterEn + 1);
                  addPair(enCandidate, jaLab[1], noteInfo.detail);
                  i = Math.max(afterEn, noteInfo.nextIdx);
                  continue;
                }
              }
            }
          }
        }
        continue;
      }

      // 3) 英語見出し（例: ### 1) hit the ground running）
      if (/^#{2,4}\s+/.test(raw)) {
        const headingText = stripMarkdown(raw);
        pendingHeadingEn = isMostlyEnglish(headingText) ? headingText : "";
        continue;
      }

      // 4) 「意味：」「日本語訳：」「和訳：」などのラベル行（英語見出し直下のみ紐づけ）
      const jaLabel = raw.match(/^(?:>\s*)?(?:\*\*)?(?:意味|日本語訳?|和訳|訳)(?:\*\*)?[：:]\s*(.+)$/);
      if (jaLabel) {
        const jaText = stripMarkdown(jaLabel[1]);
        if (hasRealJapanese(jaText) && pendingHeadingEn) {
          const noteInfo = collectFollowingNote(i + 1);
          addPair(pendingHeadingEn, jaText, noteInfo.detail);
          pendingHeadingEn = "";
          if (noteInfo.nextIdx > i) i = noteInfo.nextIdx;
        }
        continue;
      }

      // 5) 「例文：」「英語：」「EN：」などのラベル行
      const enLabel = raw.match(/^(?:>\s*)?(?:\*\*)?(?:例文|英語|英訳|英文|EN|English|表現)(?:\*\*)?[：:]\s*(.+)$/i);
      if (enLabel) {
        const enText = stripMarkdown(enLabel[1]);
        const nextIdx = nextNonEmptyIndex(lines, i + 1);
        if (nextIdx !== -1) {
          const nextRaw = lines[nextIdx].trim();
          const nextJaLabel = nextRaw.match(/^(?:>\s*)?(?:\*\*)?(?:訳|日本語訳?|和訳|意味)(?:\*\*)?[：:]\s*(.+)$/);
          if (nextJaLabel && hasRealJapanese(stripMarkdown(nextJaLabel[1]))) {
            const noteInfo = collectFollowingNote(nextIdx + 1);
            addPair(enText, nextJaLabel[1], noteInfo.detail);
            i = Math.max(nextIdx, noteInfo.nextIdx);
            continue;
          }
          if (JA_STANDALONE_LABEL_RE.test(nextRaw)) {
            const jaBodyIdx = nextNonEmptyIndex(lines, nextIdx + 1);
            if (jaBodyIdx !== -1 && hasRealJapanese(stripMarkdown(lines[jaBodyIdx]))) {
              const noteInfo = collectFollowingNote(jaBodyIdx + 1);
              addPair(enText, lines[jaBodyIdx], noteInfo.detail);
              i = Math.max(jaBodyIdx, noteInfo.nextIdx);
              continue;
            }
          }
        }
        if (hasRealJapanese(enText) && hasEnglishWords(enText)) {
          const split = enText.match(/^([A-Za-z0-9\s'".,!?~—\-]+)[（(／/](.+?)[）)]?$/);
          if (split) addPair(split[1], split[2]);
        }
        continue;
      }

      // 6) 1行の中に「英語 — 日本語」があるパターン
      const inlinePair = stripMarkdown(raw).match(/^([A-Za-z][A-Za-z0-9\s'".,!?~'\-]{2,})\s*(?:—|–|：|:|\s-\s)\s*(.+)$/);
      if (inlinePair && isValidBilingualPair(inlinePair[1], inlinePair[2])) {
        addPair(inlinePair[1], inlinePair[2]);
        continue;
      }

      // 7) 英語だけの行の直後に「日本語訳」ラベル行→本文、または直接日本語訳本文が続くパターン
      const cleanCur = stripMarkdown(raw);
      if (cleanCur.length >= 8 && countEnglishWords(cleanCur) >= 2 && isMostlyEnglish(cleanCur)) {
        const nextIdx = nextNonEmptyIndex(lines, i + 1);
        if (nextIdx !== -1 && nextIdx <= i + 2) {
          const nextRaw = lines[nextIdx].trim();

          // 直後が「日本語訳」だけのラベル行なら、そのさらに次の行を日本語訳として取得！
          if (JA_STANDALONE_LABEL_RE.test(nextRaw)) {
            const jaBodyIdx = nextNonEmptyIndex(lines, nextIdx + 1);
            if (jaBodyIdx !== -1 && jaBodyIdx <= nextIdx + 2) {
              const jaBody = stripMarkdown(lines[jaBodyIdx]);
              if (hasRealJapanese(jaBody) && !/^#{1,4}\s/.test(lines[jaBodyIdx].trim())) {
                const noteInfo = collectFollowingNote(jaBodyIdx + 1);
                addPair(cleanCur, jaBody, noteInfo.detail);
                i = Math.max(jaBodyIdx, noteInfo.nextIdx);
                continue;
              }
            }
            continue;
          }

          // 直後が「日本語訳：〇〇」形式
          const nextJaLab = nextRaw.match(/^(?:>\s*)?(?:\*\*)?(?:日本語訳?|和訳|訳|意味)(?:\*\*)?[：:]\s*(.+)$/);
          if (nextJaLab && hasRealJapanese(stripMarkdown(nextJaLab[1]))) {
            const noteInfo = collectFollowingNote(nextIdx + 1);
            addPair(cleanCur, nextJaLab[1], noteInfo.detail);
            i = Math.max(nextIdx, noteInfo.nextIdx);
            continue;
          }

          // 直後がそのまま日本語訳の行（見出し・ラベル行を除く）
          const cleanNext = stripMarkdown(nextRaw);
          if (
            nextIdx === i + 1 &&
            hasRealJapanese(cleanNext) &&
            !NOTE_STANDALONE_LABEL_RE.test(nextRaw) &&
            !/^#{1,4}\s/.test(nextRaw)
          ) {
            const noteInfo = collectFollowingNote(nextIdx + 1);
            addPair(cleanCur, cleanNext, noteInfo.detail);
            i = Math.max(nextIdx, noteInfo.nextIdx);
            continue;
          }
        }
      }
    }

    return pairs;
  }

  /* ----- 全ソースから日英対訳まとめを構築（サンプル除外・語彙/文法解説つき） ----- */
  function buildBilingualSummary(articles = [], notes = [], customGuides = [], logosItems = []) {
    const all = [];
    const seen = new Set();

    const pushValid = (item) => {
      const en = String(item.en || "").trim();
      const ja = String(item.ja || "").trim();
      if (!isValidBilingualPair(en, ja)) return;
      const key = `${en.toLowerCase()}__${ja}`;
      if (seen.has(key)) return;
      seen.add(key);
      all.push({ ...item, en, ja });
    };

    articles.forEach((article) => {
      const extracted = extractPairsFromArticle(article);
      extracted.forEach(pushValid);
    });

    (logosItems || []).forEach((item) => {
      const auto = detectAutoStudyNotes(item.en);
      pushValid({
        en: item.en,
        ja: item.ja,
        detail: item.note || "",
        vocab: (item.vocab && item.vocab.length) ? item.vocab : auto.vocab,
        grammar: (item.grammar && item.grammar.length) ? item.grammar : auto.grammar,
        sourceType: "logos",
        sourceLabel: `人生のロゴス (${item.author || "名言"})`
      });
    });

    notes.forEach((note) => {
      // 初期サンプルメモを除外
      if (note.id === "note-1" || note.id === "note-2") return;
      pushValid({
        en: note.term,
        ja: note.meaning,
        sourceType: "note",
        sourceLabel: `用語・メモ (${note.category})`
      });
    });

    const guides = [...(customGuides || []), ...DEFAULT_GUIDE_ITEMS];
    guides.forEach((g) => {
      pushValid({
        en: g.questionEn,
        ja: g.questionJa,
        sourceType: "guide",
        sourceLabel: `通訳ガイド・質問 (${g.tag})`
      });
      pushValid({
        en: g.answerEn,
        ja: g.answerJa,
        vocab: g.vocab || [],
        grammar: g.grammar || [],
        tip: g.tip || "",
        sourceType: "guide",
        sourceLabel: `通訳ガイド・回答 (${g.tag})`
      });
      (g.vocab || g.phrases || []).forEach((p) => {
        pushValid({
          en: p.en,
          ja: p.ja,
          detail: p.detail || "",
          sourceType: "guide",
          sourceLabel: `通訳ガイド・重要表現 (${g.tag})`
        });
      });
    });

    return all;
  }

  /* ----- 英語音声読み上げ（Web Speech API：高品質音声自動選択・文分割・リピート・即時停止） ----- */
  const VOICE_STORAGE_KEY = "morning_reader_voice_v1";

  // macOS などに含まれるロボット系・ジョーク系音声を自動選択・一覧から除外
  const NOVELTY_VOICE_RE =
    /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Grandma|Grandpa|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|Eddy|Flo|Reed|Rocko|Sandy|Shelley)\b/i;

  let playSessionId = 0;
  let repeatTimer = null;
  let startDelayTimer = null;
  let activeUtterance = null;
  let speechState = {
    playing: false,
    repeating: false,
    text: "",
    voiceName: ""
  };
  let lastSpokenText = "";
  let activeRate = 0.7;
  const stateListeners = new Set();
  const voicesListeners = new Set();

  function emitSpeechState() {
    const snapshot = { ...speechState };
    stateListeners.forEach((fn) => {
      try {
        fn(snapshot);
      } catch {}
    });
  }

  function scoreVoice(v) {
    if (!v || !v.lang || !/^en([-_]|$)/i.test(v.lang)) return -9999;
    const name = String(v.name || "");
    const uri = String(v.voiceURI || "");
    const combined = `${name} ${uri}`;
    const lang = String(v.lang || "").replace("_", "-").toLowerCase();

    if (NOVELTY_VOICE_RE.test(name)) return -1000;

    let score = 20;

    // 1) 最優先：Edge Neural / Natural、macOS/iOS Premium・Siri・Enhanced
    if (/Natural|Neural/i.test(combined)) score += 135;
    if (/\(Premium\)|\bPremium\b|プレミアム/i.test(combined)) score += 130;
    if (/\bSiri\b/i.test(name)) score += 122;
    if (/\(Enhanced\)|\bEnhanced\b|拡張/i.test(combined)) score += 115;

    // 2) Chrome / Android 高品質 Google 音声（標準の古い Samantha より確実に優先）
    if (/^Google US English$/i.test(name)) score += 102;
    else if (/^Google UK English/i.test(name)) score += 97;
    else if (/-network\b/i.test(combined)) score += 100; // Android Google TTS ネットワーク高品質音声
    else if (/en-us-x-|en-gb-x-/i.test(combined)) score += 86; // Android Google TTS ローカル音声
    else if (/Google/i.test(name)) score += 84;

    // 3) その他クリアな標準音声
    if (/\b(Ava|Zoe|Evan|Nathan|Allison|Daniel|Karen|Moira|Alex|Tessa)\b/i.test(name)) {
      score += 55;
    } else if (/\bSamantha\b/i.test(name)) {
      // Compact版 Samantha は Enhanced/Premium/Google より低めに設定
      score += 32;
    }

    // 4) 地域アクセント補正（米国 > 英国 > 豪・加・愛）
    if (lang === "en-us") score += 14;
    else if (lang === "en-gb") score += 9;
    else if (lang === "en-au" || lang === "en-ca" || lang === "en-ie") score += 5;

    return score;
  }

  function formatVoiceLabel(v, score) {
    const name = String(v.name || "English");
    const lang = String(v.lang || "en").replace("_", "-");
    const star = score >= 110 ? "★ " : "";
    return `${star}${name} (${lang})`;
  }

  function getEnglishVoices() {
    if (!("speechSynthesis" in global)) return [];
    const raw = global.speechSynthesis.getVoices() || [];
    const en = raw.filter((v) => v && v.lang && /^en([-_]|$)/i.test(v.lang));
    const nonNovelty = en.filter((v) => !NOVELTY_VOICE_RE.test(v.name || ""));
    const pool = nonNovelty.length > 0 ? nonNovelty : en;

    return pool
      .map((v) => {
        const s = scoreVoice(v);
        return { voice: v, name: v.name, lang: v.lang, score: s, label: formatVoiceLabel(v, s) };
      })
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }

  function getSelectedVoiceName() {
    try {
      return localStorage.getItem(VOICE_STORAGE_KEY) || "auto";
    } catch {
      return "auto";
    }
  }

  function setSelectedVoiceName(name) {
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, name || "auto");
    } catch {}
  }

  function getBestVoice() {
    const list = getEnglishVoices();
    if (list.length === 0) return null;
    const saved = getSelectedVoiceName();
    if (saved && saved !== "auto") {
      const exact = list.find((item) => item.name === saved);
      if (exact) return exact.voice;
    }
    return list[0].voice;
  }

  function cleanForSpeech(rawText) {
    return String(rawText || "")
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/\s*—\s*/g, ", ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function splitIntoChunks(rawText, isLocalVoice = false) {
    const cleaned = cleanForSpeech(rawText);
    if (!cleaned) return [];

    // ローカル音声（macOS Zoe (Premium) 等）は1回で読む方が音声エンジン競合によるロボット声落ちを防げる
    if (isLocalVoice && cleaned.length <= 800) {
      return [cleaned];
    }

    // クラウド音声（Google US English 等）は文単位で分割して15秒途切れバグを回避
    const sentences = cleaned.match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g) || [cleaned];
    const chunks = [];
    sentences.forEach((s) => {
      const t = s.trim();
      if (!t) return;
      if (t.length <= 180) {
        chunks.push(t);
        return;
      }
      const parts = t.split(/(?<=[,;:])\s+/);
      let buf = "";
      parts.forEach((p) => {
        if ((buf + " " + p).trim().length > 180 && buf) {
          chunks.push(buf.trim());
          buf = p;
        } else {
          buf = buf ? `${buf} ${p}` : p;
        }
      });
      if (buf.trim()) chunks.push(buf.trim());
    });
    return chunks.length ? chunks : [cleaned];
  }

  function stopSpeaking() {
    playSessionId += 1;
    clearTimeout(repeatTimer);
    clearTimeout(startDelayTimer);
    repeatTimer = null;
    startDelayTimer = null;
    activeUtterance = null;
    if ("speechSynthesis" in global) {
      try {
        global.speechSynthesis.cancel();
      } catch {}
    }
    if (speechState.playing) {
      speechState = {
        playing: false,
        repeating: speechState.repeating,
        text: "",
        voiceName: speechState.voiceName
      };
      emitSpeechState();
    }
  }

  function setRepeatMode(enabled) {
    const next = Boolean(enabled);
    speechState.repeating = next;
    if (!next && repeatTimer) {
      clearTimeout(repeatTimer);
      repeatTimer = null;
      speechState.playing = false;
      speechState.text = "";
    }
    emitSpeechState();
  }

  function getRepeatMode() {
    return Boolean(speechState.repeating);
  }

  function speakEnglish(text, rateOrOptions = 0.7) {
    if (!("speechSynthesis" in global)) {
      return false;
    }
    const cleanText = String(text || "").trim();
    if (!cleanText) return false;

    const opts = typeof rateOrOptions === "object" && rateOrOptions !== null
      ? rateOrOptions
      : { rate: Number(rateOrOptions) || 0.7 };
    const rate = Number(opts.rate) || 0.7;
    const repeat = typeof opts.repeat === "boolean" ? opts.repeat : speechState.repeating;

    activeRate = rate;
    lastSpokenText = cleanText;

    // 既存再生をキャンセルし、セッションIDを進める
    playSessionId += 1;
    const mySession = playSessionId;
    clearTimeout(repeatTimer);
    clearTimeout(startDelayTimer);
    repeatTimer = null;
    startDelayTimer = null;
    activeUtterance = null;

    const synth = global.speechSynthesis;
    const wasBusy = Boolean(synth.speaking || synth.pending);
    if (wasBusy) {
      try {
        synth.cancel();
      } catch {}
    }

    const chosenVoice = getBestVoice();
    const isLocalVoice = Boolean(chosenVoice && chosenVoice.localService);
    const chunks = splitIntoChunks(cleanText, isLocalVoice);

    speechState = {
      playing: true,
      repeating: repeat,
      text: cleanText,
      voiceName: chosenVoice ? chosenVoice.name : ""
    };
    emitSpeechState();

    const speakChunk = (index) => {
      if (mySession !== playSessionId) return;
      if (index >= chunks.length) {
        activeUtterance = null;
        if (speechState.repeating) {
          repeatTimer = setTimeout(() => {
            if (mySession !== playSessionId || !speechState.repeating) return;
            speakChunk(0);
          }, 1200);
        } else {
          speechState = {
            playing: false,
            repeating: speechState.repeating,
            text: "",
            voiceName: speechState.voiceName
          };
          emitSpeechState();
        }
        return;
      }

      try {
        const utter = new SpeechSynthesisUtterance(chunks[index]);
        // ガベージコレクションによる途中音声崩れ・イベント消失を防止
        activeUtterance = utter;

        const v = getBestVoice() || chosenVoice;
        // lang を先に設定し、最後に voice をセット（macOS Chrome で voice が上書きされるのを防ぐ）
        utter.lang = (v && v.lang) ? v.lang : "en-US";
        if (v) {
          utter.voice = v;
        }
        utter.rate = activeRate;
        utter.pitch = 1.0;

        utter.onend = () => {
          if (mySession !== playSessionId) return;
          if (index + 1 < chunks.length) {
            startDelayTimer = setTimeout(() => speakChunk(index + 1), 100);
          } else {
            speakChunk(index + 1);
          }
        };
        utter.onerror = (ev) => {
          if (mySession !== playSessionId) return;
          activeUtterance = null;
          if (ev && (ev.error === "interrupted" || ev.error === "canceled")) return;
          speechState = {
            playing: false,
            repeating: speechState.repeating,
            text: "",
            voiceName: speechState.voiceName
          };
          emitSpeechState();
        };

        synth.speak(utter);
      } catch (err) {
        console.warn("Speech error:", err);
        activeUtterance = null;
        if (mySession === playSessionId) {
          speechState = {
            playing: false,
            repeating: speechState.repeating,
            text: "",
            voiceName: speechState.voiceName
          };
          emitSpeechState();
        }
      }
    };

    // macOS Chrome では cancel() 直後に 0ms で speak() すると Premium 音声が機械声に落ちやすいため少し間を置く（iOS は同期実行）
    const ua = (global.navigator && global.navigator.userAgent) || "";
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    if (wasBusy && !isIOS) {
      startDelayTimer = setTimeout(() => speakChunk(0), 90);
    } else {
      speakChunk(0);
    }
    return true;
  }

  function updatePlaybackRate(rate) {
    activeRate = Number(rate) || 0.7;
  }

  function getPlaybackState() {
    return { ...speechState, lastSpokenText };
  }

  function onStateChange(listener) {
    if (typeof listener === "function") stateListeners.add(listener);
  }

  function onVoicesReady(listener) {
    if (typeof listener === "function") voicesListeners.add(listener);
  }

  if ("speechSynthesis" in global) {
    const notifyVoices = () => {
      const list = getEnglishVoices();
      voicesListeners.forEach((fn) => {
        try {
          fn(list);
        } catch {}
      });
    };
    if (typeof global.speechSynthesis.addEventListener === "function") {
      global.speechSynthesis.addEventListener("voiceschanged", notifyVoices);
    } else {
      global.speechSynthesis.onvoiceschanged = notifyVoices;
    }
    // 初期読み込み（Android Chrome などで少し遅れて到着する対策）
    setTimeout(notifyVoices, 200);
    setTimeout(notifyVoices, 1000);
  }

  MR.Guide = {
    DEFAULT_GUIDE_ITEMS,
    extractPairsFromArticle,
    buildBilingualSummary,
    getEnglishVoices,
    getBestVoice,
    getSelectedVoiceName,
    setSelectedVoiceName,
    speakEnglish,
    stopSpeaking,
    setRepeatMode,
    getRepeatMode,
    updatePlaybackRate,
    getPlaybackState,
    onStateChange,
    onVoicesReady
  };
})(window);
