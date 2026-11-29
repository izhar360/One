export type ChannelId = 1 | 2 | 3 | 4 | 5 | 6;

export interface ChannelDefinition {
  id: ChannelId;
  slug: string;
  code: string;
  roman: string;
  name: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  keywords: readonly string[];
  whisper: string;
  plainMeaning: string;
  playfulTwist: string;
  ramDassQuotes: string[];
  shellLabel: string;
  inTime: boolean;
  /** Primary & accent hex colors for cosmic atmosphere & UI harmony */
  theme: {
    primary: string;
    secondary: string;
    glow: string;
    bgFrom: string;
    bgTo: string;
    textAccent: string;
  };
  /** Visual casing opacity (1 = solid retro TV, <1 = dissolving into cosmos) */
  tvOpacity: number;
}

export const CHANNELS: readonly ChannelDefinition[] = [
  {
    id: 1,
    slug: "physical-body",
    code: "CH 01",
    roman: "I",
    name: "Physical Body",
    subtitle: "The Outer Form",
    seoTitle: "Channel I: Physical Body — The Outer Form (Ram Dass)",
    seoDescription:
      "Explore Channel 1 of Ram Dass’s Channels of Consciousness: seeing the physical body as a vehicle moving through time, and the playful 1974 Dodge van analogy.",
    keywords: [
      "Ram Dass physical body channel 1",
      "1974 Dodge van Ram Dass",
      "Channels of Consciousness",
      "outer form awareness",
    ],
    whisper: "Form, age, shape — the vehicle moving through time.",
    plainMeaning:
      "On Channel 1, you look at someone and only see the physical package: tall or short, young or aging, heavy or thin, attractive or plain. It's completely real on this channel — it's just the outermost layer of the costume.",
    playfulTwist:
      "Ram Dass compares getting stuck here to confusing yourself with your car. You own a 1974 Dodge van, and when someone asks 'Who are you?' you don't answer 'I'm a Dodge van!' Yet we spend half our lives introducing ourselves as a 47-year-old body.",
    ramDassQuotes: [
      "What you see when you look at the other human being is a physical body — man, woman, old, young, fat, thin, pretty, handsome, ugly. It's the plane of standing on the corner watching all the people go by.",
      "I guess I'm middle-aged — I have a 47-year-old body. It's like I have also a 1974 Dodge van. But you say to me, 'Who are you?' and I don't say, 'I'm a Dodge van.' Why do I choose to identify with this?",
    ],
    shellLabel: "Body",
    inTime: true,
    theme: {
      primary: "#e89456",
      secondary: "#f6c989",
      glow: "rgba(232, 148, 86, 0.28)",
      bgFrom: "#120906",
      bgTo: "#060409",
      textAccent: "#f6c989",
    },
    tvOpacity: 1,
  },
  {
    id: 2,
    slug: "psychology",
    code: "CH 02",
    roman: "II",
    name: "Psychology",
    subtitle: "The Inner Weather",
    seoTitle: "Channel II: Psychology — The Inner Weather (Ram Dass)",
    seoDescription:
      "Explore Channel 2 of Ram Dass’s Channels of Consciousness: seeing beyond outer appearance into shifting moods, personality roles, and stories of the mind.",
    keywords: [
      "Ram Dass psychology channel 2",
      "inner weather Ram Dass",
      "Channels of Consciousness",
      "somebody on the path Ram Dass",
    ],
    whisper: "Inside the shell: moods, roles, and stories passing through.",
    plainMeaning:
      "Flick the dial one notch and the physical body turns into a transparent glass jar. Now you see the shifting inner weather: excitement, pride, curiosity, boredom, love, anxiety, ambition — all passing through.",
    playfulTwist:
      "We love picking cool psychological outfits to wear: 'I'm somebody on the path — that's a good one!' or 'I'm kind of wild,' 'I'm responsible,' 'I'm working on myself.' Psychotherapy lives right here on Channel 2, endlessly rearranging the furniture inside the mind.",
    ramDassQuotes: [
      "Now you look at another person and what you see is their psychology: 'Oh, you're a manic depressive... oh, you're a happy person, I wish I was happy like you!' And the physical body is merely the carrier of that.",
      "'I'm somebody on the path' — that's a good one to be. 'I'm a curious person, I'm curious about the future.' 'I'm a responsible person.' Well, 'I'm kind of wild, I'm lazy, I'm working on myself.' These are all just different psychological takes on who one is.",
    ],
    shellLabel: "Mind",
    inTime: true,
    theme: {
      primary: "#7b6cff",
      secondary: "#5eead4",
      glow: "rgba(123, 108, 255, 0.28)",
      bgFrom: "#0b091c",
      bgTo: "#04040a",
      textAccent: "#b4adff",
    },
    tvOpacity: 1,
  },
  {
    id: 3,
    slug: "astral-identity",
    code: "CH 03",
    roman: "III",
    name: "Astral Identity",
    subtitle: "The Twelve Patterns",
    seoTitle: "Channel III: Astral Identity — The Twelve Patterns (Ram Dass)",
    seoDescription:
      "Explore Channel 3 of Ram Dass’s Channels of Consciousness: how personal quirks condense into twelve cosmic archetypes and astral blueprints.",
    keywords: [
      "Ram Dass astral identity channel 3",
      "twelve beings in the universe Ram Dass",
      "Channels of Consciousness",
      "cosmic archetypes",
    ],
    whisper: "Beneath personal mood: twelve cosmic archetypes — tap any sign.",
    plainMeaning:
      "Turn the dial again and billions of tiny personal quirks condense into big mythic patterns. Instead of endless random moods, you see timeless energetic blueprints — twelve cosmic archetypes cycling through human form.",
    playfulTwist:
      "This is the 'Oh, I know you — you're a Libra, I can tell!' channel. It feels wildly cosmic and mysterious compared to everyday small talk, though Ram Dass teases that spiritual seekers can get dazzled by flashy astral costumes too — it's still just a subtler suit of clothes.",
    ramDassQuotes: [
      "You flip it again and you say, 'Oh, I know who you are — you're a Libra, I can tell! You're a Sagittarius.' On Channel 3 there's only twelve beings in the universe, and various permutations of them.",
      "You are now seeing the astral identity of an individual — another matrix of reality, another way of looking at individual differences.",
    ],
    shellLabel: "Astral",
    inTime: true,
    theme: {
      primary: "#c084fc",
      secondary: "#60a5fa",
      glow: "rgba(192, 132, 252, 0.26)",
      bgFrom: "#100820",
      bgTo: "#04050e",
      textAccent: "#dfc2ff",
    },
    tvOpacity: 0.96,
  },
  {
    id: 4,
    slug: "soul",
    code: "CH 04",
    roman: "IV",
    name: "Soul",
    subtitle: "You in There, I'm in Here",
    seoTitle: "Channel IV: Soul — You in There, I'm in Here (Ram Dass)",
    seoDescription:
      "Explore Channel 4 of Ram Dass’s Channels of Consciousness: looking past body, mood, and stars to recognize the quiet soul looking back.",
    keywords: [
      "Ram Dass soul channel 4",
      "you in there I'm in here Ram Dass",
      "Channels of Consciousness",
      "soul recognition",
    ],
    whisper: "Behind all the casings, another quiet being looks back.",
    plainMeaning:
      "Look straight through the body, the moods, and the stars into someone's eyes. Suddenly all the noisy outer differences look like wrapping paper around a single quiet traveler — just like you, inside a different costume.",
    playfulTwist:
      "It's that sudden double-take of recognition across the room: 'Wait — you're in there?! I'm in here! Far out — how did you get into that one?' Ram Dass jokes you could almost get comfortable stopping right here... except he insists on turning the dial two more times.",
    ramDassQuotes: [
      "If you flip the dial inside your own being and look into another person's eyes, what you see is another being looking back at you inside an astral configuration, a personality, in a body. 'You in there, I'm in here — how did you get into that one?'",
      "You see that all the individual differences are all of the stuff in which this being is encased. You could almost be comfortable with that one — but unfortunately we must flick the dial a few more times!",
    ],
    shellLabel: "Soul",
    inTime: true,
    theme: {
      primary: "#fcd38d",
      secondary: "#f9a8d4",
      glow: "rgba(252, 211, 141, 0.28)",
      bgFrom: "#160a1e",
      bgTo: "#05030a",
      textAccent: "#fde6b8",
    },
    tvOpacity: 0.85,
  },
  {
    id: 5,
    slug: "the-one",
    code: "CH 05",
    roman: "V",
    name: "The One",
    subtitle: "Timeless Awareness",
    seoTitle: "Channel V: The One — Timeless Awareness (Ram Dass)",
    seoDescription:
      "Explore Channel 5 of Ram Dass’s Channels of Consciousness: nondual awareness beyond time, yourself looking at yourself, and avoiding the Up-Level trap.",
    keywords: [
      "Ram Dass The One channel 5",
      "nonduality Ram Dass",
      "up-level trap Ram Dass",
      "timeless awareness",
    ],
    whisper: "No longer two. One awareness looking through every pair of eyes.",
    plainMeaning:
      "Turn once more and the wall between 'you' and 'me' dissolves. Across countless shapes, personalities, and faces, there is only one awareness experiencing itself from every angle at once — outside of linear time.",
    playfulTwist:
      "Here 'there is only one of us playing in drag.' Ram Dass also warns against what he calls the 'Up-Level' trap: using Channel 5 as an excuse to avoid doing the dishes ('Hey, we're all one, man!'). You live on all channels at once — you just stop mistaking the costume for the actor.",
    ramDassQuotes: [
      "What you see when you look into someone else's eyes is yourself looking at yourself looking at yourself. Because on that plane there is only one of it — one awareness in a multiplicity of forms.",
      "The minute we got up into The One, there is no time anymore. Time is relative. You are going nowhere and you are coming from nowhere — nowhere but where you are now.",
    ],
    shellLabel: "One",
    inTime: false,
    theme: {
      primary: "#f8fafc",
      secondary: "#93c5fd",
      glow: "rgba(226, 232, 240, 0.26)",
      bgFrom: "#0b0e20",
      bgTo: "#03040a",
      textAccent: "#f1f5f9",
    },
    tvOpacity: 0.34,
  },
  {
    id: 6,
    slug: "the-void",
    code: "CH 06",
    roman: "VI",
    name: "The Void",
    subtitle: "Before the Word",
    seoTitle: "Channel VI: The Void — Before the Word (Ram Dass)",
    seoDescription:
      "Explore Channel 6 of Ram Dass’s Channels of Consciousness: pure silent potential before vibration or form, and gracefully returning down through the dial.",
    keywords: [
      "Ram Dass The Void channel 6",
      "before the word Ram Dass",
      "Channels of Consciousness",
      "stillness nonduality",
    ],
    whisper: "You disappear, I disappear, and the dial disappears.",
    plainMeaning:
      "One final turn — and even the idea of 'oneness' or a viewer watching a screen vanishes into pure, silent potential before vibration, shape, or name. From here, everything gracefully condenses back down into form.",
    playfulTwist:
      "Even the TV itself gives up and disappears! And once you've touched the silence, coming back down isn't a mistake — it's the cosmic punchline: 'I am the Void who manifests as the One who becomes the many... wearing a 47-year-old body and driving a '74 Dodge van.'",
    ramDassQuotes: [
      "If you allow me to flick the dial just once more — if you haven't given up completely yet — you disappear, and I disappear, and the dial disappears. Before the Word, before the vibratory uniqueness... unspeakable, unknowable, unseeable, inconceivable.",
      "If we start from the top and go on down into the grosser planes: I am the Void who manifests as the One who becomes the many, who has a unique set of factors to work out through a unique astral, psychological, and physical body.",
    ],
    shellLabel: "Void",
    inTime: false,
    theme: {
      primary: "#94a3b8",
      secondary: "#475569",
      glow: "rgba(148, 163, 184, 0.08)",
      bgFrom: "#020206",
      bgTo: "#010103",
      textAccent: "#cbd5e1",
    },
    tvOpacity: 0,
  },
] as const;

export function getChannel(id: ChannelId): ChannelDefinition {
  return CHANNELS[id - 1];
}

export function getChannelBySlug(slug: string): ChannelDefinition | undefined {
  return CHANNELS.find((ch) => ch.slug === slug);
}

export interface ChannelFaq {
  question: string;
  answer: string;
}

export const CHANNEL_FAQS: readonly ChannelFaq[] = [
  {
    question: "What are Ram Dass's six channels of consciousness?",
    answer:
      "In his classic Channels of Consciousness talk, Ram Dass uses a television dial metaphor for how we perceive ourselves and others across six simultaneous layers: Channel 1 (Physical Body), Channel 2 (Psychology), Channel 3 (Astral Identity), Channel 4 (Soul), Channel 5 (The One), and Channel 6 (The Void).",
  },
  {
    question: "What does Ram Dass mean by the 1974 Dodge van on Channel 1?",
    answer:
      "Ram Dass compares identifying solely with your aging physical body to introducing yourself as your car. You drive a body through time the way you drive a van, yet the awareness experiencing it is not merely the vehicle.",
  },
  {
    question: "What happens on Channel 4 (Soul) and Channel 5 (The One)?",
    answer:
      "On Channel 4, outer differences drop away into mutual recognition between two quiet beings ('you in there, I'm in here'). Turning once more to Channel 5 dissolves even the boundary between two viewers into timeless nondual awareness: one consciousness looking through every pair of eyes.",
  },
  {
    question: "What is the 'Up-Level' trap Ram Dass warns about?",
    answer:
      "The Up-Level trap is using spiritual oneness on Channel 5 as an excuse to ignore everyday responsibilities on Channels 1 and 2. Ram Dass reminds listeners that we live on all channels at once — awakening means enjoying the costume without mistaking it for who you truly are.",
  },
  {
    question: "How do I use this interactive Ram Dass dial experience?",
    answer:
      "Turn the retro television on, then drag the rotary dial, click channels 1 through 6, swipe on mobile, or press keys 1–6 and ? (Meaning) to explore generative visuals, ambient Web Audio soundscapes, and curated passages for each layer of awareness.",
  },
] as const;

export const BODY_ECHOES = [
  "young",
  "old",
  "tall",
  "short",
  "pretty",
  "handsome",
  "middle-aged",
  "youthful",
  "wrinkled",
  "athletic",
  "slender",
  "broad-shouldered",
  "grey-haired",
  "weathered",
  "radiant",
  "strong",
  "thin",
  "heavy",
  "plain",
  "soft",
  "man",
  "woman",
  "just the vehicle",
  "passing by",
] as const;

export interface MindThought {
  label: string;
  tone: "warm" | "bright" | "cool";
}

export const MIND_THOUGHTS: readonly MindThought[] = [
  { label: "happy", tone: "warm" },
  { label: "on the path", tone: "bright" },
  { label: "curious about the future", tone: "bright" },
  { label: "kind of wild", tone: "warm" },
  { label: "responsible", tone: "bright" },
  { label: "elated", tone: "warm" },
  { label: "working on myself", tone: "bright" },
  { label: "grateful", tone: "warm" },
  { label: "in love", tone: "warm" },
  { label: "lazy", tone: "cool" },
  { label: "peaceful", tone: "bright" },
  { label: "manic", tone: "warm" },
  { label: "hopeful", tone: "warm" },
  { label: "playful", tone: "warm" },
  { label: "anxious", tone: "cool" },
  { label: "lonely", tone: "cool" },
  { label: "ambitious", tone: "bright" },
  { label: "afraid", tone: "cool" },
  { label: "joyful", tone: "warm" },
  { label: "daydreaming", tone: "bright" },
] as const;

export interface ZodiacArchetype {
  glyph: string;
  name: string;
  key: string;
  essence: string;
}

export const ZODIAC_ARCHETYPES: readonly ZodiacArchetype[] = [
  { glyph: "♈", name: "Aries", key: "Spark", essence: "Raw impulse entering form" },
  { glyph: "♉", name: "Taurus", key: "Root", essence: "Steady earth and tactile presence" },
  { glyph: "♊", name: "Gemini", key: "Mirror", essence: "Curious mind weaving two poles" },
  { glyph: "♋", name: "Cancer", key: "Tide", essence: "Protective feeling and inner home" },
  { glyph: "♌", name: "Leo", key: "Radiance", essence: "Heart-fire stepping into light" },
  { glyph: "♍", name: "Virgo", key: "Order", essence: "Pattern, discernment, and care" },
  { glyph: "♎", name: "Libra", key: "Balance", essence: "Harmony mirrored in another" },
  { glyph: "♏", name: "Scorpio", key: "Depth", essence: "Transformation beneath the surface" },
  { glyph: "♐", name: "Sagittarius", key: "Arrow", essence: "Aiming past the known horizon" },
  { glyph: "♑", name: "Capricorn", key: "Summit", essence: "Patient structure shaped by time" },
  { glyph: "♒", name: "Aquarius", key: "Current", essence: "Shared signal across the whole" },
  { glyph: "♓", name: "Pisces", key: "Ocean", essence: "Boundaries softening back to sea" },
] as const;
