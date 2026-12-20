/* =========================================================
   js/guide.js — 有能な通訳ガイドの「意外な視点」英会話 & 詳細解説 + 日英対訳まとめ
   - 誇張ジョークではなく、違う角度からの解釈で「なるほど、くすっ」と笑える知的回答集
   - 少し難しめの重要単語・熟語・構文・文法を丁寧に深掘り解説
   - 既存記事・ガイド・用語メモから日英対訳ペアを自動抽出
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
          en: "be obsessed with ~",
          ja: "〜に取り憑かれている、〜に異常にこだわる",
          detail: "「好き」より強く、頭から離れないニュアンス。People assume we're obsessed with rules. で「ルール狂いだと思われている」と軽く自虐できます。"
        },
        {
          en: "quiet awkwardness",
          ja: "静かな気まずさ、なんとも言えない居心地の悪さ",
          detail: "awkward（気まずい・ぎこちない）の名詞形。怒鳴られる怖さではなく、日本の「無言の気まずさ」を言い表すのにドンピシャな表現です。"
        },
        {
          en: "spare A from B",
          ja: "AにB（嫌なこと・手間）をさせずに済ませる、免れさせる",
          detail: "とても上品で便利な動詞。spare millions of people from having to apologize =「何百万人もの人が謝らずに済むようにする」。"
        },
        {
          en: "nationwide",
          ja: "全国規模の、国全体の",
          detail: "worldwide（世界規模の）の国内版。ちょっとした日常習慣を「全国規模のプロジェクト」と言い換えることで、くすっと笑える意外性が出ます。"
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
          detail: "前置詞 from の後ろなので have to（〜しなければならない）が having to に変化しています。「謝らざるを得ない状況から免れる」という意味になります。"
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
          en: "outsource A to B",
          ja: "AをBに外注する、外部委託する",
          detail: "本来はビジネス用語。あえて日常の「ゴミ持ち帰り」に使うことで、知的な皮肉とくすっと来る面白さが生まれます。"
        },
        {
          en: "subtle",
          ja: "微妙な、さりげない、言葉にしにくい",
          detail: "発音注意：b は発音せず「サトル」。文化の細かいニュアンスを語る通訳ガイドの必須単語です。"
        },
        {
          en: "pick up after someone",
          ja: "（誰かの）散らかしたものを片付ける、後始末をする",
          detail: "pick up（拾う）＋ after（〜のあとを）。「誰かが片付けてくれるだろう」という甘えを表現できる超実用熟語です。"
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
          detail: "議論や文化の違いを説明するときに頻出。Does that sound contradictory?（それって矛盾して聞こえますか？）のように使えます。"
        },
        {
          en: "reflection",
          ja: "内省、静かに自分を見つめ直すこと（本来は「反射」）",
          detail: "鏡に映すイメージから「静かに振り返ること」。お寺の落ち着いた空気を説明するのにぴったりな美しい単語です。"
        },
        {
          en: "subscribe to ~",
          ja: "〜を定期購読する、〜のサブスクに加入する／（考え方に）賛同する",
          detail: "「サブスク契約する」と「信条を受け入れる」のダブルミーニングになっており、英語ネイティブほどニヤッとする知的な言い回しです。"
        },
        {
          en: "at once",
          ja: "一度に、同時に",
          detail: "all at once で「全部いっぺんに」。short & sharp に文を締められます。"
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
          en: "attentive",
          ja: "気配りの行き届いた、よく注意を払っている",
          detail: "日本の接客（おもてなし）を説明するときの切り札単語。kind や nice よりずっとプロフェッショナルな響きになります。"
        },
        {
          en: "baseline",
          ja: "基準線、最低限の標準ライン",
          detail: "「特別な加点」ではなく「当たり前の出発点」というニュアンスが一語で伝わります。"
        },
        {
          en: "imply",
          ja: "（言葉にせず）暗に意味する、ほのめかす",
          detail: "直接言ったわけじゃないのに「そういう意味に受け取られてしまう」を表す重要動詞。accidentally / quietly と相性抜群です。"
        },
        {
          en: "land well",
          ja: "（言葉や気持ちが）相手の心にうまく届く、好評を得る",
          detail: "「着地する」から転じて「意図通りに伝わる」。That joke didn't land.（その冗談は滑った）のようにも使います。"
        }
      ],
      grammar: [
        {
          pattern: "be treated as A rather than B（BというよりAとして扱われる）",
          detail: "A rather than B は「BではなくむしろA」。価値観の優先順位をクリアに対比できる重要表現です。"
        },
        {
          pattern: "関係代名詞の省略：a bonus (that) you unlock with cash",
          detail: "「現金で解放するボーナス」。ゲームの課金アイテムのような現代的比喩を関係代名詞節でサラッと挟んでいます。"
        },
        {
          pattern: "be worth + 名詞 / 動名詞（〜の価値がある）",
          detail: "worth their best effort =「全力を尽くす価値がある」。be worth trying（試す価値がある）など応用範囲が極めて広い構文です。"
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
          en: "leisurely",
          ja: "ゆったりとした、急がない（形容詞・副詞どちらも可）",
          detail: "-ly が付いていますが形容詞としても使います（a leisurely dinner = ゆったりした夕食）。"
        },
        {
          en: "essentially",
          ja: "本質的には、要するに、突き詰めると",
          detail: "意外な定義を言い切るとき（Slurping is essentially...）に挟むと、説得力とユーモアが同時に出ます。"
        },
        {
          en: "built-in",
          ja: "内蔵型の、組み込み式の",
          detail: "本来は家電や機能の言葉。人間の口の動きを「内蔵型の冷却装置（a built-in cooling system）」と言い換える意外性が光ります。"
        },
        {
          en: "inhale",
          ja: "（香り・空気などを）吸い込む",
          detail: "対義語は exhale（吐き出す）。smell より「一気に鼻と口から取り込む」臨場感が出ます。"
        }
      ],
      grammar: [
        {
          pattern: "the second + S + V（〜した瞬間に）",
          detail: "as soon as の口語的で生き生きした言い換え。the second they hit the broth =「スープに触れたその瞬間に」。the moment も同じ使い方ができます。"
        },
        {
          pattern: "関係代名詞 + 使役動詞：that lets you inhale ~",
          detail: "「あなたに〜させてくれる（〜を可能にしてくれる）冷却装置」。無生物主語 + let + 人 + 動詞の原形は、道具や仕組みを説明する万能パターンです。"
        },
        {
          pattern: "at one's peak（最盛期に、一番良い状態で）",
          detail: "finish the noodles at their peak =「麺が最高のコンディションのうちに食べ終える」。食べ物にも人にも使える上品な表現です。"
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
          en: "credit A (for B)",
          ja: "（成果や理由を）Aのおかげだと考える、Aの功績とする",
          detail: "動詞の credit は中上級者の証。People credit our love of convenience =「みんな便利さ好きのせいにする（おかげだと言う）」。"
        },
        {
          en: "suspect (that) ~",
          ja: "（確証はないが）実は〜ではないかと思う・踏んでいる",
          detail: "think より「こっそり見抜いている」ようなウィットのある響きになります。"
        },
        {
          en: "introverted",
          ja: "内向的な（対義語：extroverted 外向的な）",
          detail: "人間向けの形容詞を自販機に当てて「最も内向的なホスト」と呼ぶことで、日本人なら思わず頷いてしまう意外性が生まれます。"
        },
        {
          en: "small talk",
          ja: "ちょっとした世間話、当たり障りのない雑談",
          detail: "海外のレジでは定番の How's your day going? のような世間話を指します。"
        }
      ],
      grammar: [
        {
          pattern: "非制限用法の which：..., which is true",
          detail: "前の文全体（便利さのおかげだと言われること）を受けて「それは確かに本当なのですが」と柔らかく肯定してから、本音（but I suspect...）へ繋ぐ洗練された流れです。"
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
          en: "bubble wrap",
          ja: "緩衝材のプチプチ",
          detail: "emotional bubble wrap =「心の緩衝材」。堅苦しい礼儀作法を身近な日用品に例える絶妙な表現です。"
        },
        {
          en: "negotiate",
          ja: "交渉する、折り合いをつける",
          detail: "無言のお辞儀を「silently negotiating（無言で交渉している）」と捉え直すのが知的ユーモアのコツです。"
        },
        {
          en: "humble / humbler",
          ja: "謙虚な、控えめな（比較級 humbler）",
          detail: "modest と並ぶ日本文化解説の必須単語。"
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
          en: "visual shorthand",
          ja: "視覚的な記号・合図（一目で連想させる省略表現）",
          detail: "shorthand は本来「速記」。「タトゥー＝怖い人」という短絡的な連想を中立的かつ知的に表現できる見事な語彙です。"
        },
        {
          en: "outdated",
          ja: "時代遅れの、古くなった",
          detail: "old より「今の時代にはもう合っていない」というニュアンスが明確に伝わります。"
        },
        {
          en: "tense up",
          ja: "（緊張で）体がこわばる、身構える",
          detail: "温泉の「リラックス」と正反対の状態を一言で表す表現。"
        },
        {
          en: "overthink",
          ja: "考えすぎる、余計に気を遣いすぎる",
          detail: "where nobody has to overthink it =「誰も余計に気を揉まずに済む場所」。とても自然で現代的な英語です。"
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

      const jaLabel = raw.match(/^(?:>\s*)?(?:\*\*)?(?:意味|日本語訳?|和訳|訳)(?:\*\*)?[：:]\s*(.+)$/);
      if (jaLabel) {
        const jaText = stripMarkdown(jaLabel[1]);
        pendingMeaningJa = jaText;
        if (pendingHeadingEn) {
          addPair(pendingHeadingEn, jaText);
        }
        continue;
      }

      const enLabel = raw.match(/^(?:>\s*)?(?:\*\*)?(?:例文|英語|英訳|EN|English|表現)(?:\*\*)?[：:]\s*(.+)$/i);
      if (enLabel) {
        const enText = stripMarkdown(enLabel[1]);
        const nextRaw = (lines[i + 1] || "").trim();
        const nextJaLabel = nextRaw.match(/^(?:>\s*)?(?:\*\*)?(?:訳|日本語訳?|和訳|意味)(?:\*\*)?[：:]\s*(.+)$/);
        if (nextJaLabel) {
          addPair(enText, nextJaLabel[1]);
          i++;
        } else if (hasJapanese(enText) && hasEnglishWords(enText)) {
          const split = enText.match(/^([A-Za-z0-9\s'".,!?~—\-]+)[（(／/](.+?)[）)]?$/);
          if (split) addPair(split[1], split[2]);
        } else if (pendingMeaningJa) {
          addPair(enText, pendingMeaningJa);
        }
        continue;
      }

      const inlinePair = stripMarkdown(raw).match(/^([A-Za-z][A-Za-z0-9\s'".,!?~'\-]{3,})\s*(?:—|–|：|:|\s-\s)\s*(.+)$/);
      if (inlinePair && hasEnglishWords(inlinePair[1]) && hasJapanese(inlinePair[2])) {
        addPair(inlinePair[1], inlinePair[2]);
        continue;
      }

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

    articles.forEach((article) => {
      const extracted = extractPairsFromArticle(article);
      extracted.forEach((item) => all.push(item));
    });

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
      (g.vocab || g.phrases || []).forEach((p) => {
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
