import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "system" | "light" | "dark";
export interface Preferences {
  theme: Theme;
  compact: boolean;
  fontSize: number;
  reducedMotion: boolean;
  dailyMinutes: number;
  weeklyMinutes: number;
  focus: number;
  shortBreak: number;
  longBreak: number;
  interest: string;
  level: string;
  certification: string;
  subjects: string[];
  interviewGoal: string;
  reminders: boolean;
  examMinutes: number;
  reviewLimit: number;
  searchJobs: boolean;
}
export const defaults: Preferences = {
  theme: "system",
  compact: false,
  fontSize: 16,
  reducedMotion: false,
  dailyMinutes: 30,
  weeklyMinutes: 0,
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
  interest: "",
  level: "",
  certification: "",
  subjects: [],
  interviewGoal: "",
  reminders: true,
  examMinutes: 15,
  reviewLimit: 20,
  searchJobs: false,
};
export const usePrefs = create<
  Preferences & { set: (values: Partial<Preferences>) => void }
>()(
  persist((set) => ({ ...defaults, set }), {
    name: "career-hub-preferences-v1",
  }),
);
