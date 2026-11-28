import type { MemoryItem, Profile, Strictness } from "./storage"

export interface Reply {
  english: string
  hinglish: string
  correction?: { said: string; better: string; note: string }
  word?: { word: string; meaning: string }
  memory?: { label: string; value: string }
}

type Rule = { test: RegExp; said: string; better: string; note: string }

const rules: Rule[] = [
  { test: /\bi am knowing\b/i, said: "I am knowing him", better: "I know him", note: "Habit ke liye 'know' use karo — 'am knowing' nahi." },
  { test: /\bhe go\b/i, said: "He go to office", better: "He goes to office", note: "He/She ke saath verb mein -s lagta hai." },
  { test: /\bshe don't\b/i, said: "She don't like it", better: "She doesn't like it", note: "She ke saath 'doesn't' aata hai." },
  { test: /\byesterday i go\b/i, said: "Yesterday I go", better: "Yesterday I went", note: "Past time ke saath 'went' bolo, 'go' nahi." },
  { test: /\bi have went\b/i, said: "I have went", better: "I have gone", note: "Have ke baad 'gone' aata hai." },
  { test: /\bi am agree\b/i, said: "I am agree", better: "I agree", note: "‘Agree’ khud verb hai — ‘am’ hatana padega." },
  { test: /\bvery much thanks\b/i, said: "Very much thanks", better: "Thank you so much", note: "Natural tareeka: 'Thank you so much'." },
  { test: /\bi am knowing\b/i, said: "I am knowing", better: "I know", note: "Knowing ko continuous nahi bolte." },
]

const dictionary: Record<string, { meaning: string; hinglish: string }> = {
  commute: { meaning: "the journey to work or school", hinglish: "Office ya school jaane ka safar, jaise bus ya metro mein jaana." },
  deadline: { meaning: "the last date to finish something", hinglish: "Kaam khatam karne ki aakhri date — is se pehle submit karna hota hai." },
  hesitate: { meaning: "to pause because you are unsure", hinglish: "Soch kar rukna, dar ya shak ki wajah se bolne mein atakna." },
  routine: { meaning: "the usual things you do every day", hinglish: "Roz ka normal kaam — jaise uthna, brush, office jaana." },
  confident: { meaning: "feeling sure about yourself", hinglish: "Khud par bharosa hona, dare bina bol paana." },
  practice: { meaning: "doing something again to get better", hinglish: "Baar baar karke behtar hona, jaise roz English bolna." },
}

const openers = [
  "So, how was your day? Tell me one good thing.",
  "What did you do today? I am listening.",
  "Tell me something small about your day — even a boring bit is fine.",
]

export function companionReply(
  input: string,
  profile: Profile | null,
  strictness: Strictness,
  memory: MemoryItem[],
  turn: number,
): Reply {
  const text = input.trim()
  const name = profile?.name || "friend"

  if (!text) {
    return {
      english: `Hey ${name}, tap the mic and just say anything. Even one word is enough.`,
      hinglish: `${name}, mic dabao aur kuch bhi bolo — ek word bhi chalega.`,
    }
  }

  const correction = rules.find((rule) => rule.test.test(text))
  const stopWords = new Set(["the", "a", "an", "this", "that", "your", "my", "word", "meaning"])
  const wordMatch =
    text.match(/meaning\s+of\s+([a-zA-Z]+)/i) ??
    text.match(/(?:what does|what is|means?)\s+([a-zA-Z]+)/i)
  const candidate = wordMatch?.[1]?.toLowerCase()
  const word = candidate && !stopWords.has(candidate) ? candidate : undefined

  if (word && dictionary[word]) {
    const entry = dictionary[word]
    return {
      english: `“${word}” means ${entry.meaning}. Try it: “My ${word} is simple today.”`,
      hinglish: `${entry.hinglish} Ek chhota sentence bana kar bolo — ${word} tumhare din ke baare mein.`,
      word: { word, meaning: entry.meaning },
    }
  }
  if (word) {
    return {
      english: `“${word}” — explain karna tha na? Bolo isse tumhare apne din mein kaise use karoge.`,
      hinglish: `Is word ka matlab main aage seekh lunga. Tum ise apne din se judge karo — kahan aa sakta hai?`,
      word: { word, meaning: "meaning saved — revise in Notebook" },
    }
  }

  const nameMatch = text.match(/my name is ([a-zA-Z]+)/i)
  const workMatch = text.match(/i (?:work|study) (?:as|in) ([a-zA-Z ]{3,30})/i)
  const likeMatch = text.match(/i (?:like|love|enjoy) ([a-zA-Z ]{3,30})/i)
  let remembered: { label: string; value: string } | undefined
  if (nameMatch) remembered = { label: "Name", value: nameMatch[1] }
  else if (workMatch) remembered = { label: "Work / study", value: workMatch[1].trim() }
  else if (likeMatch) remembered = { label: "Likes", value: likeMatch[1].trim() }

  const askedQuestion = /\?/.test(text)
  const short = text.split(/\s+/).length <= 3
  const strictEnough = strictness !== "gentle" || !!correction

  let english: string
  let hinglish: string

  if (correction && strictEnough) {
    english = `Small fix: say “${correction.better}”. ${correction.note}`
    hinglish = `${correction.note} Baaki flow mast tha — ab wahi line dobara bolo.`
  } else if (askedQuestion) {
    english = `Good question, ${name}. Let us take it slowly — what do you think first?`
    hinglish = `Bahut badhiya sawaal hai. Thoda socho, phir apne shabdon mein jawab do.`
  } else if (short) {
    english = `Nice. Add two more words — I am really listening.`
    hinglish = `Badiya! Ab isme do aur words jodo — main sun raha hoon.`
  } else {
    english = openers[turn % openers.length]
    hinglish = `Samajh gaya, ${name}. Ab thoda aur bolo — din kaisa raha?`
  }

  const known = memory.find((item) => item.label.toLowerCase() === "name")
  if (known && turn % 5 === 4) {
    english = `By the way ${known.value}, you mentioned that earlier — I remembered. Now tell me more.`
    hinglish = `${known.value}, ye main pehle se jaanta hoon — device par hi save hai. aur batao?`
  }

  return {
    english,
    hinglish,
    correction: correction
      ? { said: correction.said, better: correction.better, note: correction.note }
      : undefined,
    memory: remembered,
  }
}

export function speak(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = "en-IN"
  utterance.rate = rate
  utterance.pitch = 1
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel()
  }
}
