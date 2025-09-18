// AI Website Knowledge Base
// This file is auto-generated from your Subscriptions and AIFeatures pages.
// Import and use in your backend to answer user questions with up-to-date info.

export const subscriptionPlans = [
  {
    id: 'free',
    name: 'Explorer',
    price: '$0',
    period: 'forever',
    description: 'Perfect for discovering AI possibilities',
    features: [
      'Browse complete AI tools directory',
      'Access comprehensive learning materials',
      'Join our vibrant community',
      'Professional profile management',
      'Read expert AI guides & tutorials'
    ],
    limitations: [
      'No Dra conversations',
      'No Pi access',
      'Standard community support only'
    ]
  },
  {
    id: 'assistant',
    name: 'Dra',
    price: '$10',
    period: 'per month',
    description: 'Get your personal AI guide for transformation',
    features: [
      'Everything in Explorer plan',
      'Unlimited Dra conversations',
      '100 monthly AI chat sessions',
      'Personalized AI recommendations',
      'Priority email & chat support',
      'Advanced prompt templates library',
      'Custom AI workflow suggestions'
    ],
    limitations: [
      'No Pi access',
      'Monthly conversation limits apply'
    ]
  },
  {
    id: 'orchestrator',
    name: 'Pidra Orchestrator',
    price: '$20',
    period: 'per month',
    description: 'Master AI with full project orchestration power',
    features: [
      'Everything in Dra plan',
      'Full Pi access',
      '500 monthly AI conversations',
      'Advanced project planning & execution',
      'Custom AI workflow automation',
      'White-glove premium support',
      'Unlimited prompt templates',
      'Early access to new features'
    ],
    limitations: []
  }
];

export const aiAssistants = [
  {
    id: 'dra',
    name: 'Dra',
    subtitle: 'Your AI Journey Companion',
    description: 'Personalized guidance and support throughout your AI learning journey',
    features: [
      'Personalized recommendations',
      'Goal setting & tracking',
      'Motivational support',
      'Progress insights'
    ]
  },
  {
    id: 'pi',
    name: 'Pidra Orchestrator',
    subtitle: 'AI Project Orchestrator',
    description: 'Intelligent project management and workflow automation for AI initiatives',
    features: [
      'Project planning',
      'Task automation',
      'Team collaboration',
      'Progress tracking'
    ]
  }
];

export const freeTools = [
  {
    id: 'directory',
    title: 'AI Tools Directory',
    description: 'Discover the perfect AI tools for your specific needs'
  },
  {
    id: 'prompts',
    title: 'Prompt Guide',
    description: 'Master the art of writing effective AI prompts'
  }
];

export interface PromptStructure {
  ai: string;
  label: string;
  structure: string;
  expansion: string[];
  example: string;
  dos: string[];
  donts: string[];
}

export const promptStructures: PromptStructure[] = [
  {
    ai: 'gpt',
    label: 'GPT (Text AI)',
    structure: '[Instruction / Task] + [Role] + [Target audience] + [Detailed context] + [Format] + [Tone]',
    expansion: [
      'Instruction: What do you want? ("explain," "Generate," "Summarize")',
      'Role: Who should it pretend to be? ("Act as a lawyer…")',
      'Audience: Who is the response for? ("For a high school student…")',
      'Context: Add key background info, constraints, or purpose',
      'Format: Define layout: list, bullet points, markdown, code, table, etc.',
      'Tone: Define how it should sound: formal, persuasive, casual, etc.'
    ],
    example: 'Act as a product manager. Summarize the key differences between Agile and Waterfall for a new intern, in 5 bullet points, using simple language and a neutral tone.',
    dos: [
      'Break tasks into steps',
      'Set formatting expectations',
      'Specify length/complexity'
    ],
    donts: [
      'Be vague ("Tell me about…")',
      'Forget audience/tone',
      'Ask for everything at once (split big tasks)'
    ]
  },
  {
    ai: 'dalle',
    label: 'DALL·E (Image AI)',
    structure: '[Main Subject] + [Scene / Action] + [Style] + [Mood / Lighting] + [Camera Angle / Composition] + [Background Details]',
    expansion: [
      'Main Subject: What\'s in the center? (e.g., "a cat wearing armor")',
      'Scene: What are they doing? Where are they? ("riding a dragon in a storm")',
      'Style: Choose 1: realistic, cartoon, 3D render, oil painting, etc.',
      'Mood/Lighting: Warm, cinematic, night, glowing, dark ambient, etc.',
      'Composition: "Close-up," "wide shot," "side view," "centered portrait"',
      'Details: Clothing, texture, colors, environment elements'
    ],
    example: 'A cyberpunk samurai cat standing on a neon-lit rooftop at night, wearing reflective armor, cinematic lighting, ultra-realistic 3D style, wide shot with rain and fog in the background.',
    dos: [
      'Choose 1 subject only',
      'Be visually specific: materials, colors, time of day',
      'Use photography terms if you want realism'
    ],
    donts: [
      'Use abstract language (e.g., "beautiful," "nice")',
      'Forget the style — it drastically affects results'
    ]
  },
  {
    ai: 'cursor',
    label: 'Cursor (Code AI)',
    structure: '[What You Want] + [Language / Stack] + [Scope / File Name] + [Detailed Behavior or Edge Cases] + [Current Code (optional)] + [Expected Output or Error Fix]',
    expansion: [
      'Goal: "Write a function to..." or "Fix this error..."',
      'Language: Specify: TypeScript, Python, etc.',
      'Context: What part of the app or file?',
      'Details: Conditions, edge cases, input/output formats',
      'Code Snippet: If available, paste current attempt',
      'Expected Output: What should happen after it runs?'
    ],
    example: 'In a Next.js app with Prisma, write a middleware to block access to /admin if the user is not an admin. Use TypeScript, and return a JSON error if unauthorized.',
    dos: [
      'Include the filename or file type when possible',
      'Mention framework and tools (e.g., Zod, Express)',
      'Ask for code comments if you\'re learning'
    ],
    donts: [
      'Ask vague questions like "Why isn\'t this working?" with no context',
      'Expect it to guess your stack'
    ]
  },
  {
    ai: 'lovable',
    label: 'Lovable (Dating & Emotional AI)',
    structure: '[Situation] + [Intent / Goal] + [Tone] + [Constraints / Personality Details] + [Option Count (optional)]',
    expansion: [
      'Situation: Be emotionally honest ("I\'m nervous to text my ex...")',
      'Intent: Flirt? Apologize? Break the ice? Get advice?',
      'Tone: Funny, empathetic, direct, playful, sincere?',
      'Constraints: Short? Avoid emojis? Cultural sensitivity?',
      'Personal traits: Describe yourself or them briefly if helpful'
    ],
    example: 'I just matched with someone into music and books. I want a witty first message to make her smile — nothing too cheesy. I\'m into dark humor.',
    dos: [
      'Be vulnerable — more personal = better',
      'Ask for 2-3 variations',
      'Give emotional cues ("I want it flirty but not cringe")'
    ],
    donts: [
      'Ask generically ("Give me an opener")',
      'Lie about your intent — it confuses the tone'
    ]
  },
  {
    ai: 'suno',
    label: 'Suno (Music AI)',
    structure: '[Genre] + [Mood] + [Tempo] + [Key Instruments or Vocal Style] + [Scene / Purpose] + [Lyrics/No Lyrics]',
    expansion: [
      'Genre: Pick one (lofi, techno, jazz, trap, orchestral...)',
      'Mood: Chill, uplifting, cinematic, dreamy, haunting',
      'Tempo: Slow, medium, fast (or BPM if known)',
      'Instruments: Piano, synth, drums, electric guitar...',
      'Scene: What\'s it for? (e.g., gym, meditation, background)',
      'Vocals: With/without? Male/female? Full song vs background vocals?'
    ],
    example: 'Ambient techno with deep bass and soft synths, medium tempo, no vocals. Made for working late at night — calm and hypnotic.',
    dos: [
      'Match all elements to a consistent vibe',
      'Mention usage: "for a YouTube vlog," "for deep focus"',
      'Ask for stems or structure if needed (e.g., "verse-chorus")'
    ],
    donts: [
      'Mix conflicting moods (e.g., "happy but scary")',
      'Skip tempo or instruments — they guide the engine'
    ]
  }
]; 