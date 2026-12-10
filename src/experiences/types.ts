import type { MelodyId } from '../lib/festiveAudio'

export interface Source {
  label: string
  url: string
}

export interface QuizQ {
  q: string
  options: string[]
  answer: number
  why: string
}

export interface Fact {
  emoji: string
  title: string
  text: string
}

export interface Joke {
  setup: string
  punch: string
}

export interface Gift {
  emoji: string
  title: string
  text: string
}

export interface Country {
  flag: string
  name: string
  title: string
  text: string
}

export interface Movie {
  clue: string
  title: string
  options: string[]
  fun: string
}

export interface Track {
  title: string
  year: string
  colour: string
  text: string
  melody?: MelodyId
}

export interface Riddle {
  q: string
  hint: string
  a: string
}

export interface TimelineEvent {
  year: string
  title: string
  text: string
}

export interface Hotspot {
  id: string
  emoji: string
  label: string
  x: number
  y: number
  text: string
}

export type ExperienceData =
  | { kind: 'cracker'; jokes: Joke[] }
  | { kind: 'jokes'; jokes: Joke[] }
  | { kind: 'quiz'; questions: QuizQ[] }
  | { kind: 'tree'; fact: string }
  | { kind: 'factdeck'; variant: 'victorian' | 'solstice'; facts: Fact[] }
  | { kind: 'wildlife'; facts: Fact[] }
  | { kind: 'movies'; movies: Movie[] }
  | { kind: 'presents'; gifts: Gift[] }
  | { kind: 'world'; countries: Country[] }
  | { kind: 'snowflake'; fact: string }
  | { kind: 'music'; tracks: Track[] }
  | { kind: 'riddles'; riddles: Riddle[] }
  | { kind: 'memory'; pairs: string[] }
  | { kind: 'snowglobe'; facts: string[] }
  | { kind: 'timeline'; events: TimelineEvent[] }
  | { kind: 'lights'; fact: string }
  | { kind: 'scramble'; words: string[] }
  | { kind: 'scene'; scene: 'cottage' | 'market'; hotspots: Hotspot[] }
  | { kind: 'finale' }

export interface Experience {
  day: number
  title: string
  tagline: string
  emoji: string
  /** CSS background for the experience panel. */
  background: string
  sources: Source[]
  data: ExperienceData
}
