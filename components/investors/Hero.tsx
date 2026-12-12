import Image from 'next/image'
import Pencil from '@/components/Pencil'

const SUBCOPY =
  "We're Hardline, the first voice operations platform for the field. We get a lot of inbound right now and not a lot of spare hours, so instead of running the same intro call for the hundredth time, we put it here. Take a few minutes to see who we are. If it's a fit, we'd love to talk."

export default function Hero() {
  return (
    <section className="hl-dark hl-dark-rich">
      <div className="section-container py-20 md:py-28 animate-fade-up">
        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <p className="section-label mb-5">For prospective investors</p>

            <h1 className="hl-h1 text-4xl md:text-6xl">
              Get to know Hardline in <Pencil tone="mint">5 minutes.</Pencil>
            </h1>

            <p className="mt-9 max-w-2xl text-[17px] leading-relaxed text-[color:var(--paper-80)]">
              {SUBCOPY}
            </p>
          </div>

          <div className="flex justify-center md:justify-end">
            <Image
              src="/call-summary-phones.png"
              alt="A client call on one phone and Hardline's automatic call summary on the other, with the change order, cost and to-dos pulled out"
              width={1568}
              height={1992}
              priority
              className="h-auto w-full max-w-[653px]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
