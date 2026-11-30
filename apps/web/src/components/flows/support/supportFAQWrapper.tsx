import { RyogoEnclosedIcon } from "@/components/icons/ryogoIcon"
import { SectionWrapper } from "@/components/page/pageWrappers"
import { RyogoCaption, RyogoSmall } from "@/components/typography"
import { ChevronRight } from "lucide-react"

export type SupportFAQItemType = {
  question: string
  answer: string
}

export function SupportFAQWrapper({ children }: { children: React.ReactNode }) {
  return (
    <SectionWrapper id="faqs" className="justify-center divide-y items-center">
      {children}
    </SectionWrapper>
  )
}

export function SupportFAQItem({
  question,
  answer,
}: {
  question: string
  answer: string
}) {
  return (
    <details className="group flex flex-col gap-1 lg:gap-1.5 w-full px-1.5 lg:px-2 py-3 lg:py-4">
      <summary className="flex items-center gap-2 lg:gap-3">
        <RyogoEnclosedIcon
          size="sm"
          icon={ChevronRight}
          color="slate"
          className="transition group-open:rotate-90"
          thick
        />
        <RyogoSmall color="slate" weight="font-bold">
          {question}
        </RyogoSmall>
      </summary>
      <RyogoCaption color="slate">{answer}</RyogoCaption>
    </details>
  )
}
