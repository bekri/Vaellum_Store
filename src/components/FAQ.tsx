import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: 'How fast is delivery?',
    answer: 'Our delivery is instant. As soon as your payment is confirmed, the digital key or gift card code is displayed on your screen and sent to your verified email address immediately.',
  },
  {
    question: 'Are the keys global?',
    answer: 'We offer both Global and Region-locked keys. Each product page clearly indicates the region compatibility. Please ensure you select the correct region for your account before purchasing.',
  },
  {
    question: 'How do I redeem my code?',
    answer: 'Redemption instructions vary by platform. Generally, you can redeem codes in the "Redeem Code" section of the respective store (Steam, PlayStation Store, Xbox Store, etc.). Detailed instructions are included with your purchase email.',
  },
];

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-24 bg-zinc-950/50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-4xl font-black tracking-tight">Frequently Asked Questions</h2>
          <p className="text-zinc-500">Everything you need to know about Vaellum and our digital delivery system.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-white/5 bg-zinc-900 transition-all hover:border-white/10"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="flex w-full items-center justify-between p-6 text-left focus:outline-none"
              >
                <span className="text-lg font-bold text-white">{faq.question}</span>
                <ChevronDown
                  className={`h-5 w-5 text-zinc-500 transition-transform duration-300 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                  >
                    <div className="border-t border-white/5 p-6 text-zinc-400 leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
