export type StoryColor = 'amber' | 'green' | 'sky' | 'purple'

export interface StoryLine {
  speaker: 'A' | 'B' | 'narrator'
  speakerName: string
  text: string
  cn: string
}

export interface Vocab {
  word: string
  meaning: string
}

export interface Story {
  id: string
  title: string
  titleCn: string
  emojis: string
  color: StoryColor
  level: 'easy' | 'medium'
  lines: StoryLine[]
  vocab: Vocab[]
}

export const STORIES: Story[] = [
  {
    id: 'coffee',
    title: 'A Coffee Morning',
    titleCn: '早上的咖啡馆',
    emojis: '☕️🥐🏪',
    color: 'amber',
    level: 'easy',
    lines: [
      { speaker: 'narrator', speakerName: '', text: 'Emma walks into a coffee shop on a sunny morning.', cn: '一个晴天早晨，艾玛走进了一家咖啡馆。' },
      { speaker: 'A', speakerName: 'Emma', text: 'Good morning! Can I have a latte, please?', cn: '早上好！请给我一杯拿铁。' },
      { speaker: 'B', speakerName: 'Barista', text: 'Sure! Small, medium, or large?', cn: '好的！要小杯、中杯还是大杯？' },
      { speaker: 'A', speakerName: 'Emma', text: 'Medium, please. And a chocolate muffin.', cn: '中杯，谢谢。还要一个巧克力松饼。' },
      { speaker: 'B', speakerName: 'Barista', text: 'Great choice! That will be five dollars.', cn: '非常好的选择！一共五美元。' },
      { speaker: 'A', speakerName: 'Emma', text: "Here you go. Thank you so much!", cn: '给你。非常感谢！' },
      { speaker: 'B', speakerName: 'Barista', text: "You're welcome! Enjoy your morning!", cn: '不客气！祝你早晨愉快！' },
    ],
    vocab: [
      { word: 'latte', meaning: '拿铁（咖啡）' },
      { word: 'medium', meaning: '中等的；中杯' },
      { word: 'muffin', meaning: '松饼' },
      { word: 'choice', meaning: '选择' },
    ],
  },
  {
    id: 'park',
    title: 'Friends at the Park',
    titleCn: '公园里的新朋友',
    emojis: '🌳🌸🛝',
    color: 'green',
    level: 'easy',
    lines: [
      { speaker: 'narrator', speakerName: '', text: 'Tom is playing in the park when he sees a new kid.', cn: '汤姆在公园玩耍，这时他看到了一个新来的小朋友。' },
      { speaker: 'A', speakerName: 'Tom', text: 'Hi! I am Tom. What is your name?', cn: '嗨！我叫汤姆。你叫什么名字？' },
      { speaker: 'B', speakerName: 'Lily', text: 'My name is Lily. Nice to meet you!', cn: '我叫莉莉。很高兴认识你！' },
      { speaker: 'A', speakerName: 'Tom', text: 'Nice to meet you too! Do you like to play on the swings?', cn: '我也很高兴认识你！你喜欢荡秋千吗？' },
      { speaker: 'B', speakerName: 'Lily', text: 'Yes, I love swings! Can we play together?', cn: '喜欢，我超爱荡秋千！我们可以一起玩吗？' },
      { speaker: 'A', speakerName: 'Tom', text: "Of course! Come on, let's go!", cn: '当然可以！来吧，我们走！' },
      { speaker: 'narrator', speakerName: '', text: 'And just like that, Tom and Lily became best friends.', cn: '就这样，汤姆和莉莉成为了最好的朋友。' },
    ],
    vocab: [
      { word: 'swings', meaning: '秋千' },
      { word: 'together', meaning: '一起' },
      { word: 'meet', meaning: '认识；遇见' },
      { word: 'course', meaning: '当然（of course）' },
    ],
  },
  {
    id: 'supermarket',
    title: 'Shopping with Mom',
    titleCn: '和妈妈去超市',
    emojis: '🛒🍎🧃',
    color: 'sky',
    level: 'medium',
    lines: [
      { speaker: 'narrator', speakerName: '', text: 'Mom and Jack are shopping for dinner at the supermarket.', cn: '妈妈和杰克正在超市为晚餐购物。' },
      { speaker: 'A', speakerName: 'Jack', text: 'Mom, can we get some apples?', cn: '妈妈，我们能买一些苹果吗？' },
      { speaker: 'B', speakerName: 'Mom', text: 'Good idea! Pick the red ones — they are sweeter.', cn: '好主意！选红苹果——它们更甜。' },
      { speaker: 'A', speakerName: 'Jack', text: 'Okay! What else do we need?', cn: '好的！我们还需要买什么？' },
      { speaker: 'B', speakerName: 'Mom', text: 'We need milk, eggs, and some bread.', cn: '我们需要牛奶、鸡蛋和一些面包。' },
      { speaker: 'A', speakerName: 'Jack', text: 'I see the milk! It is in aisle three.', cn: '我看到牛奶了！在第三排货架。' },
      { speaker: 'B', speakerName: 'Mom', text: 'Great job! You are a great helper today, Jack.', cn: '做得很好！你今天真是帮了大忙，杰克。' },
    ],
    vocab: [
      { word: 'supermarket', meaning: '超市' },
      { word: 'sweeter', meaning: '更甜的' },
      { word: 'aisle', meaning: '货架通道' },
      { word: 'helper', meaning: '帮手' },
    ],
  },
  {
    id: 'library',
    title: 'The Magic Book',
    titleCn: '图书馆里的魔法书',
    emojis: '📚✨🔮',
    color: 'purple',
    level: 'medium',
    lines: [
      { speaker: 'narrator', speakerName: '', text: 'Mia finds a strange glowing book on the library shelf.', cn: '米娅在图书馆书架上发现了一本奇怪的发光书。' },
      { speaker: 'A', speakerName: 'Mia', text: 'Wow, this book is glowing! What is inside?', cn: '哇，这本书在发光！里面是什么？' },
      { speaker: 'B', speakerName: 'Book', text: 'I am a magic book. I can take you on an adventure!', cn: '我是一本魔法书。我可以带你去冒险！' },
      { speaker: 'A', speakerName: 'Mia', text: 'An adventure? Where will we go?', cn: '冒险？我们要去哪里？' },
      { speaker: 'B', speakerName: 'Book', text: 'Anywhere you can dream of! Close your eyes and imagine.', cn: '任何你能梦到的地方！闭上眼睛，好好想象。' },
      { speaker: 'A', speakerName: 'Mia', text: 'I imagine a land full of rainbows and flying horses!', cn: '我想象一片充满彩虹和飞马的土地！' },
      { speaker: 'B', speakerName: 'Book', text: 'Then off we go! Hold on tight!', cn: '那我们出发啦！抓紧了！' },
    ],
    vocab: [
      { word: 'glowing', meaning: '发光的' },
      { word: 'adventure', meaning: '冒险' },
      { word: 'imagine', meaning: '想象' },
      { word: 'rainbows', meaning: '彩虹' },
    ],
  },
]
