"use client"

import { Info } from "lucide-react"
import { useLanguage } from "@/lib/useLanguage"
import type { SupportedLanguage } from "@/lib/i18n"

interface AssessmentDisclaimerProps {
  className?: string
}

export function AssessmentDisclaimer({ className = "" }: AssessmentDisclaimerProps) {
  const { language } = useLanguage()
  
  const content: Record<SupportedLanguage, any> = {
    en: {
      title: "",
      text: "This self-reflection tool is for educational purposes only. Results are not a diagnosis. If you have concerns about your mental health, please consult with a mental health expert."
    },
    bn: {
      title: "",
      text: "এই স্ব-মূল্যায়ন সরঞ্জামটি শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে। ফলাফল কোনো রোগনির্ণয় নয়। আপনার মানসিক স্বাস্থ্য নিয়ে উদ্বেগ থাকলে একজন যোগ্য মানসিক স্বাস্থ্য পেশাদারের সঙ্গে পরামর্শ করুন।"
    }
  }
  
  const text = content[language as keyof typeof content] ?? content.en
  
  return (
    <div className={`rounded-lg bg-blue-50 border-2 border-blue-300 p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
                    <p className="text-xs text-blue-800">
            {text.text}
          </p>
        </div>
      </div>
    </div>
  )
}
