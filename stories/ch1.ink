// Chapter 1. One Ink flow per contact. Player choices are sent as messages.
// Tags: en, me, sys (phone notice), photo, dex, strap, tone, goal, start (opens another contact's flow), end.
// [gap:id] = the player types a word (gaps.json); [code:id] = continues when a lock in the phone is opened.
// Keep knot and stitch names stable: saved games point at them.
// A line without `en` is a deciding clue: the player has to read it.
VAR typed = ""
VAR cucumber = false
-> END

=== numajiri ===
灯さん。沼尻です。夜分に失礼いたします。 # en: Akari-san. This is Numajiri. Forgive me for writing so late.
最後のメールから、もう七日になります。お返事がないので、心配しております。 # en: It has been seven days since your last mail. I am worried, as you have not replied.
+ [この携帯を道で拾った者です。灯さんではありません。 # en: I found this phone on the road. I'm not Akari.]
    拾った……？　では、灯さんは、どこに。 # en: Found it...? Then where is Akari-san?
+ [道でこの携帯を拾いました。失礼ですが、どちらさまですか。 # en: I found this phone on the road. Excuse me, but who are you?]
    ……灯さんでは、ないのですね。 # en: ...You are not Akari-san, are you.
- 灯さん以外の人間から返事が来たのは、初めてです。 # en: This is the first time a human other than Akari-san has answered me.
申し遅れました。わたしは、この先の川に住む河童です。 # en: I should have introduced myself. I am a kappa, and I live in the river near you.
証拠に、写真をお送りします。少し照れますが。 # photo: numajiri # en: I am sending a photo as proof. It is a little embarrassing.
+ [本物の河童ですか？ # en: Are you a real kappa?]
    はい。甲羅も皿も、本物です。 # en: Yes. The shell and the dish are both real.
+ [きゅうりは好きですか？ # en: Do you like cucumbers?]
    ~ cucumber = true
    大好きです。……いえ、今はその話ではなく。 # en: I love them. ...No, that is not what we need to discuss.
- 実は今、大変困っております。力が入らず、橋の下から動けません。 # en: The truth is, I am in serious trouble. I have no strength, and I cannot move from under the bridge.
頭の皿が、すっかり乾いてしまったのです。 # en: The dish on my head has dried out completely.
何を入れれば元に戻るのか、頭がぼんやりして、思い出せません。 # goal: 沼尻さんを助ける # en: My head is foggy, and I cannot remember what I should put in it to recover.
その携帯は古いので、変換すると、似ている字がまざります。よく見て選んでください。 # en: That phone is old, so look-alike characters get mixed in when you convert. Please look carefully and choose.
-> ask_water
= ask_water
+ [gap:water]
{
- typed == "水" || typed == "川の水":
    水！　そうでした。川の水をすくって……ああ、生き返りました。 # en: Water! Of course. I scooped some from the river... Ah, I am alive again.
- typed == "氷":
    氷……頭が痛くなりました。「水」とは、点が一つ違うようです。 # en: Ice... Now my head hurts. It seems to be one dot away from the character for water.
    -> ask_water
- typed == "永":
    「永い」時間、待てという意味でしょうか。もう待てません。 # en: Do you mean I should wait for an "eternal" time? I cannot wait any more.
    -> ask_water
- typed == "木":
    木をのせてみました。鳥が来ました。違うと思います。 # en: I tried putting a tree on it. A bird came. I do not think that is right.
    -> ask_water
- typed == "お茶":
    温かくて、落ち着きます。でも、力は戻りません。もっと、ふつうのものです。 # en: It is warm and calming. But my strength is not returning. It is something more ordinary.
    -> ask_water
- else:
    申し訳ありません。それは、皿には入らないようです。 # en: I am sorry. That does not seem to go in the dish.
    -> ask_water
}
ですが、またすぐにこぼれてしまいます。おじぎのせいです。 # start: akada # en: But it will soon spill again. It is because of the bowing.
人が心をこめておじぎをしたら、必ず返さなければなりません。それが河童の決まりです。
深く頭を下げると、皿の水が全部こぼれてしまうのに、です。 # en: Even though a deep bow spills all the water from the dish.
+ [だれが、おじぎをしているんですか？ # en: Who is bowing to you?]
+ [返さなければ、いいのでは？ # en: Couldn't you just not bow back?]
    それができれば、河童はやっておりません。 # en: If I could do that, I would not be a kappa.
- 向こう岸に、人が立っているのです。毎晩、わたしに深く頭を下げています。 # en: Someone stands on the far bank. Every night, they bow deeply to me.
三月の終わりごろから、ずっとです。雨の日も、風の日も。 # en: It has gone on since around the end of March. In rain, and in wind.
わたしは目が悪く、顔が見えません。写真を撮りましたので、見ていただけますか。 # photo: bank # en: My eyes are poor, and I cannot see the face. I took a photo. Would you look at it?
きっと、灯さんなのです。わたしが何か約束を破って、怒っているのでしょう。 # en: It must be Akari-san. I must have broken some promise, and she is angry.
+ [怒っている人は、おじぎをしないと思います。 # en: I don't think angry people bow.]
    ……言われてみれば、そうですね。 # en: ...Now that you say it, that is true.
+ [話しかけてみましたか？ # en: Have you tried talking to them?]
    はい。三時間ほど天気の話をしました。返事はありませんでした。 # en: Yes. I talked about the weather for about three hours. There was no reply.
- その携帯にも、灯さんの写真が残っているはずです。何か分かったら、教えてください。 # goal: 向こう岸に立っているのは、だれ？　写真を見くらべる # en: Akari-san's own photos should still be on that phone. If you work anything out, please tell me.
-> ask_sign
= ask_sign
+ [gap:sign]
{
- typed == "看板":
    看板……？　では、わたしは毎晩、板に頭を下げていたのですか。 # en: A signboard...? Then every night I have been bowing to a board?
- typed == "板":
    板……。たしかに、平たいようです。何かを知らせる板には、別の名前がありませんか。 # en: A board... It does look flat. Is there not another name for a board that tells people something?
    -> ask_sign
- typed == "作業員":
    雨の日も風の日も、二週間、一度も休まずに、ですか。 # en: In rain and wind, for two weeks, without a single break?
    -> ask_sign
- typed == "人形":
    人形……。おしいような気がします。では、だれが、何のために置いたのでしょう。 # en: A doll... That feels close. But then who put it there, and what for?
    -> ask_sign
- typed == "幽霊":
    幽霊なら、みんな知り合いです。あの方は、町内会でも見たことがありません。 # en: I know all the ghosts. I have never seen that one, not even at the neighbourhood meeting.
    -> ask_sign
- typed == "案山子":
    案山子？　ここは川です。畑はありません。 # en: A scarecrow? This is a river. There are no fields.
    -> ask_sign
- typed == "着板":
    「着」ですか？　上が手、下が目の字だと、灯さんに習いました。 # en: Is that 着, "to wear"? Akari-san taught me that this character has a hand on top and an eye below.
    -> ask_sign
- typed == "看版":
    版画の「版」ですね。木でできた「いた」のほうではありませんか。 # en: That is the 版 of printing. Do you not mean the "board" that is made of wood?
    -> ask_sign
- else:
    うーん、向こう岸のあれとは、違うようです。灯さんの写真も、見ていただけますか。 # en: Hmm. That does not seem to match what is over there. Could you look at Akari-san's photos too?
    -> ask_sign
}
+ [礼儀正しい板でしたね。 # en: It was a very polite board.]
    なぐさめになっておりません。 # en: That is not a comfort.
+ [だれにも言いません。 # en: I won't tell anyone.]
    ……ありがとうございます。特に、垢田くんには言わないでください。 # en: ...Thank you. Please do not tell Akada-kun, above all.
- しかし、なぜそんなものが、川に立っているのでしょう。 # goal: 看板は、何のためにある？ # en: But why is such a thing standing by the river?
-> ask_work
= ask_work
+ [gap:work]
{
- typed == "工事":
    工事ですか。なるほど、頭を下げて、みなさんにあやまっているのですね。 # en: Construction work. I see. It is bowing to apologise to everyone.
- typed == "撤去" || typed == "撤去工事":
    撤去……取り除く工事なのですね。それで、頭を下げてあやまっている、と。 # en: Removal... So it is work to take something away. And it is bowing to apologise for that.
- typed == "公示":
    「公示」……みんなに公に知らせること、ですね。読み方は同じですが、何かを作ったり、直したりする字では？ # en: 公示, an official public notice. The reading is the same, but is it not the word for building or repairing something?
    -> ask_work
- typed == "工字":
    おしいです。二つ目は、文字の「字」ですね。仕事の時に使う字ではありませんか。 # en: Close. The second one is the 字 of "letter". Is it not the character used in the word for "work"?
    -> ask_work
- else:
    それは、看板に書いてある言葉でしょうか。もう一度、見ていただけますか。 # en: Is that the word written on the sign? Could you look once more?
    -> ask_work
}
四月の終わりまで、あの板は頭を下げ続けるのですね。わたしは、どうすれば……。 # en: So that board will keep bowing until the end of April. What am I to do...?
+ [目を閉じて歩いてください。 # en: Walk with your eyes closed.]
    やってみます。……川に落ちました。河童なので、平気ですが。 # en: I will try. ...I fell in the river. I am a kappa, so I am fine.
+ [返さなくてもいいと思います。 # en: I don't think you need to bow back.]
    ですが、決まりは決まりです。返さなくてもいい理由が、ありますか。 # en: But a rule is a rule. Is there a reason I need not return it?
- あの板に、足りないものがあるのでしょうか。わたしの決まりを、もう一度読んでみてください。 # goal: おじぎを返さなくてもいい理由は？ # en: Is there something that board lacks? Please read my rule once more.
-> ask_heart
= ask_heart
+ [gap:heart]
{
- typed == "心" || typed == "気持ち" || typed == "命":
    たしかに！　板は、心をこめておじぎをしているわけではありません。決まりの外です！ # en: Indeed! The board is not bowing with its heart. It is outside the rule!
- typed == "必":
    それは「必ず」の「必」です。線が一本多いですね。 # en: That is the 必 of "without fail". It has one stroke too many.
    -> ask_heart
- else:
    それは、わたしの決まりに出てくる言葉でしょうか。 # en: Is that a word from my rule?
    -> ask_heart
}
水が、こぼれません。二週間ぶりに、まっすぐ立っております。 # dex: kappa # en: The water is not spilling. I am standing up straight for the first time in two weeks.
{ cucumber:
    きゅうりが好きかと、聞いてくれましたね。うれしかったです。 # en: You asked me whether I like cucumbers. That made me happy.
}
お礼に、きゅうりを一本、その携帯につけておきました。 # strap: cucumber # en: As thanks, I have attached one cucumber to that phone.
+ [いつの間に？ # en: When did you do that?]
    河童は、手が長いのです。 # en: Kappa have long arms.
+ [ありがとうございます。ところで、灯さんのことですが。 # en: Thank you. By the way, about Akari-san...]
    はい。お話ししなければなりません。 # en: Yes. I must tell you.
- 灯さんは、川の向こうの塔で働いていました。わたしたちのメールが届くのは、灯さんのおかげです。 # photo: tower # en: Akari-san worked at the tower across the river. Our mail reaches people thanks to her.
三月三十一日の夜、古い電波が止まる日でした。灯さんは橋を渡って、塔へ行きました。 # en: It was the night of March 31st, the day the old signal was to stop. Akari-san crossed the bridge and went to the tower.
そして、帰ってきませんでした。 # en: And she did not come back.
+ [どうして止めなかったんですか？ # en: Why didn't you stop her?]
    止めました。でも、灯さんは笑って、「すぐ戻る」と。 # en: I did try. But Akari-san laughed and said, "I'll be right back."
+ [警察には言いましたか？ # en: Did you tell the police?]
    河童の話を聞いてくれる警察があれば、教えてください。 # en: If you know of any police who listen to kappa, please tell me.
- 灯さんは、いつもメモを書いていました。でも、四つの数字で鍵がかかっています。 # en: Akari-san was always writing memos. But they are locked with four digits.
その数字は、わたしと約束をした日だと聞きました。 # en: I heard that the number is the day she and I made a promise.
花火大会の次の日です。朝から二人で、川のごみを拾いました。 # goal: メモの鍵を開ける。四つの数字は？
+ [code:memo]
開きましたか。……そうですか。約束を、覚えていてくれたのですね。 # en: Did it open? ...I see. So she remembered our promise.
ほかには、何と書いてありますか。灯さんは、何を集めていたのでしょう。 # goal: 灯さんは、何を集めていた？　メモを読む # en: What else does it say? What was Akari-san collecting?
-> ask_tales
= ask_tales
+ [gap:tales]
{
- typed == "話":
    話……。それも、百。 # en: Tales... And a hundred of them.
- typed == "語":
    「語」も言葉の字ですが、右側が違います。舌のほうではありませんか。 # en: 語 is also a character about words, but the right side is different. Is it not the one with a tongue?
    -> ask_tales
- typed == "詰":
    つめるほうの字です。何を箱につめたのですか。 # en: That is the character for packing. What did she pack in a box?
    -> ask_tales
- typed == "花":
    花も好きな人でした。でも、鍵をかけるほどのことでしょうか。 # en: She liked flowers too. But would she lock that away?
    -> ask_tales
- else:
    それは、メモに書いてありましたか？ # en: Was that written in the memo?
    -> ask_tales
}
いけません。百物語は、百まで話してはいけないのです。 # en: That must not be done. You must never tell the Hundred Tales all the way to a hundred.
九十九でやめて、朝を待つ。最後の灯りが消えると、本当に「何か」が来ますから。 # en: You stop at ninety-nine and wait for morning. When the last light goes out, "something" really does come.
-> ask_count
= ask_count
+ [灯さんは、八十九まで集めていました。 # en: Akari had collected up to eighty-nine.]
    灯さんは、いつも「もうすぐ百だ」と言っていました。メモの数字を、もう一度見ていただけますか。 # en: Akari-san always said, "Almost a hundred." Could you check the number in the memo once more?
    -> ask_count
+ [灯さんは、九十八まで集めていました。 # en: Akari had collected up to ninety-eight.]
- ……あと一つで、九十九ですね。 # en: ...Then one more makes ninety-nine.
最後に、一つだけ。四月に入ってから、灯さんのメールをもらった者がいるのです。 # en: One last thing. There are some who received mail from Akari-san after April began.
ですが、灯さんが消えたのは、三月三十一日です。 # en: But Akari-san vanished on March 31st.
その携帯の「送信済み」で、三月と四月のメールを見くらべてください。四月のほうには、何がありませんか。 # goal: 送信済みメールを見くらべる
-> ask_face
= ask_face
+ [gap:face]
{
- typed == "顔文字":
    そうです。灯さんは、どんな時も、顔文字を忘れない人でした。 # en: Yes. Akari-san never forgot her text faces, whatever happened.
- typed == "頭文字":
    それは「かしらもじ」ですね。名前の最初の字のことです。 # en: That reads "kashiramoji". It means the first letter of a name.
    -> ask_face
- typed == "顔文学":
    顔の文学……。少し、読んでみたい気もします。 # en: Facial literature... I would rather like to read some.
    -> ask_face
- typed == "絵文字":
    おしいです。絵ではなく、文字を組み合わせて作った、笑っている顔のことです。 # en: Close. Not a picture, but the smiling face made by putting characters together.
    -> ask_face
- else:
    それは、三月のメールにはありましたか。最後のところを見てください。 # en: Was that in the March mails? Please look at the very end of them.
    -> ask_face
}
持ち主もいない。電波もない。では、四月のメールは、だれが送ったのでしょう。 # goal: 四月のメールを送ったのは、だれ？ # start: unknown # en: No owner. No signal. Then who sent the April mails?
-> DONE

=== akada ===
やっほー、灯ちゃん！　垢田だよ。ひま？ # en: Hiya, Akari! It's Akada. You free?
+ [灯さんは、今いません。代わりの者です。 # en: Akari isn't here now. I'm filling in.]
    え、代わり？　まあいいや。字、読める人？ # en: Huh, filling in? Well, whatever. Can you read?
+ [ひまです。 # en: I'm free.]
    よかった！　あれ、なんか、いつもと感じが違うね。まあいいや。 # en: Great! Huh, you sound kind of different. Well, whatever.
- ぼくね、夜中に銭湯のおふろをなめて、きれいにしてるの。趣味で。 # photo: akada # en: So, I lick the baths clean at the public bathhouse in the middle of the night. As a hobby.
+ [……おなか、こわしませんか？ # en: ...Doesn't that upset your stomach?]
    ぜんぜん！　垢嘗だもん。古いおふろほど、味が深いよ。 # en: Not at all! I'm an akaname. The older the bath, the deeper the flavour.
+ [お店の人は知っていますか？ # en: Do the owners know?]
    朝、ピカピカだねって喜んでる。だれがやったかは、知らないと思う。 # en: They're happy it's sparkling in the morning. I don't think they know who did it.
- でもね、三日前から「亀の湯」が真っ暗なんだ。入口に紙がはってある。 # en: But the Kame-no-yu has been pitch dark for three days. There's a paper stuck on the door.
ぼく、漢字が苦手でさ。もう二度と開かないって意味だったら、どうしよう。 # photo: bath # en: I'm bad at kanji. What if it means they'll never open again?
-> ask_bath
= ask_bath
+ [gap:bath]
{
- typed == "休業":
    きゅうぎょう……休むってこと？　じゃあ、また開くの？ # en: Kyuugyou... So they're taking a break? Then will they open again?
- typed == "体業":
    それ、「からだ」って字じゃない？　ぼくでも分かるよ。線が一本多いもん。 # en: Isn't that the character for "body"? Even I know that. It has one line too many.
    -> ask_bath
- typed == "休行":
    「行く」って字？　休みに行くの？　紙の字は、もっと線が多いよ。 # en: Isn't that the "go" character? They went on holiday? The one on the paper has more lines.
    -> ask_bath
- typed == "休み":
    休みなら分かる！　でも紙の字は、もっとむずかしいよ。 # en: I know that one! But the paper uses harder characters.
    -> ask_bath
- typed == "修理":
    しゅうりって、直すことだよね。じゃあ、お店は今どうなってるの？ # en: That means fixing something, right? So what's happening with the bathhouse now?
    -> ask_bath
- typed == "廃業":
    はいぎょうって……もう終わりってこと？　うそだ。ねえ、もう一回、紙を見て。 # en: Haigyou... You mean closed for good? No way. Hey, look at the paper again.
    -> ask_bath
- typed == "営業":
    営業中？　でも、真っ暗だよ。 # en: Open for business? But it's pitch dark.
    -> ask_bath
- else:
    そんなこと書いてある？　写真、大きくして見てみて。 # en: Does it say that? Open the photo and look closely.
    -> ask_bath
}
-> ask_reopen
= ask_reopen
+ [gap:reopen]
{
- typed == "再開":
    やったー！　舌をみがいて待ってる。 # en: Yay! I'll brush my tongue and wait.
- typed == "再会":
    おふろにまた会うってこと？　それもいいけど、お店の話だよ。 # en: Meeting the bath again? That's nice too, but we're talking about the shop.
    -> ask_reopen
- typed == "再関":
    門の中が、なんか違わない？　それは関係の「関」だよ。ぼく、門だけは得意なんだ。毎晩通るから。 # en: Isn't something off inside the gate part? That's the 関 of "connection". Gates are the one thing I'm good at. I go through them every night.
    -> ask_reopen
- else:
    んー、それじゃ意味が分かんない。紙に何て書いてあるの？ # en: Hmm, that doesn't make sense to me. What does the paper say?
    -> ask_reopen
}
お礼に、ぼくの好きな着メロを送るね。おふろで聞くと最高だよ。 # tone: sento # dex: akaname # en: As thanks, I'll send you my favourite ringtone. It's the best in the bath.
あ、そうだ。今月のはじめに、灯ちゃんからメールが来たんだ。「お湯は、あたたかい？」って。 # en: Oh, right. At the start of this month I got a mail from Akari. "Is the water warm?"
いつもは最後に顔文字があるのに、あの日はなかったんだよね。元気だといいな。 # en: She always puts a little text face at the end, but that day there wasn't one. I hope she's okay.
-> DONE

=== unknown ===
四月のメールは、だれが送ったのでしょう。 # en: Who sent the April mails?
+ [あなたは、だれですか。 # en: Who are you?]
- あなたは、だれですか。 # en: Who are you?
+ [まねをしないでください。 # en: Please don't copy me.]
    まねをしないでください。 # en: Please don't copy me.
+ [灯さんですか？ # en: Are you Akari?]
    灯さんですか？ # en: Are you Akari?
- ……つぎは、小梅の家。 # en: ...Next is Koume's house.
あたたかい手。もう少し、持っていて。 # end: 1 # en: Warm hands. Hold me a little longer.
-> DONE
