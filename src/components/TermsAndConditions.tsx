import React, { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { ScrollText, ArrowDown, Check, ChevronDown } from "lucide-react";
import { TERMS_AND_CONDITIONS_SECTIONS, TERMS_AND_CONDITIONS_HEADER } from "../data/terms";

interface TermsAndConditionsProps {
  onAccept: () => void;
  senderName: string;
}

export const TermsAndConditions: React.FC<TermsAndConditionsProps> = ({
  onAccept,
  senderName,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [percentRead, setPercentRead] = useState(0);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    
    // Calculate percentage read
    if (scrollHeight > clientHeight) {
      const percentage = Math.min(
        100,
        Math.round((scrollTop / (scrollHeight - clientHeight)) * 100)
      );
      setPercentRead(percentage);
    }

    // Check if scrolled near the bottom (with a 8px buffer)
    if (scrollHeight - scrollTop - clientHeight <= 8) {
      setHasScrolledToBottom(true);
    }
  };

  // Run initial check in case container is somehow already scrolled or short
  useEffect(() => {
    if (scrollRef.current) {
      const { scrollHeight, clientHeight } = scrollRef.current;
      if (scrollHeight <= clientHeight + 10) {
        setHasScrolledToBottom(true);
        setPercentRead(100);
      }
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-full bg-white overflow-hidden"
      id="terms_and_conditions_container"
    >
      {/* Header Panel */}
      <div className="p-5 bg-gradient-to-r from-[#1565C0] via-[#0E4990] to-[#E53935] text-white flex flex-col gap-1.5 shrink-0 shadow-lg">
        <div className="flex items-center gap-2" id="terms_header_title">
          <ScrollText className="w-5 h-5 text-red-300 animate-pulse" />
          <h2 className="font-bold text-lg tracking-tight uppercase">
            Legal Agreement
          </h2>
        </div>
        <p className="text-xs text-slate-150 font-normal leading-relaxed text-blue-50">
          Dear <span className="font-semibold text-white">{senderName}</span>, {TERMS_AND_CONDITIONS_HEADER}
        </p>

        {/* Reading progress track */}
        <div className="w-full bg-black/20 h-1 rounded-full overflow-hidden mt-2">
          <div
            className="bg-green-400 h-full transition-all duration-150"
            style={{ width: `${percentRead}%` }}
          />
        </div>
      </div>

      {/* Terms Display Panel */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent space-y-5 bg-slate-50 text-slate-700 text-sm leading-relaxed"
        id="terms_document_scroller"
        style={{ scrollBehavior: "smooth" }}
      >
        <div className="border-b border-slate-250 pb-3" id="terms_doc_intro">
          <h1 className="font-bold text-slate-900 text-center text-sm tracking-wide">
            ZURI LOGISTICS ECONOMY CARGO TERMS & CONDITIONS
          </h1>
          <p className="text-[11px] text-center text-slate-500 font-mono mt-1">
            Reference: ZURI-EC-TNC-2026
          </p>
        </div>

        {TERMS_AND_CONDITIONS_SECTIONS.map((section, index) => {
          if (!section.content) return null; // skip title placeholders
          return (
            <div key={index} className="space-y-1.5" id={`section-${index}`}>
              <h3 className="font-bold text-slate-900 text-xs tracking-wider uppercase font-sans flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1565C0]" />
                {section.title}
              </h3>
              <p className="whitespace-pre-wrap font-sans text-xs text-slate-600 leading-relaxed text-justify">
                {section.content}
              </p>
            </div>
          );
        })}
      </div>

      {/* Dynamic Actions Footer */}
      <div className="p-4 border-t border-slate-100 bg-white shadow-md shrink-0 flex flex-col gap-3" id="terms_action_footer">
        
        {/* Scroll Helper Hint */}
        {!hasScrolledToBottom && (
          <div
            onClick={() => {
              if (scrollRef.current) {
                // Smoothly scroll down a segment
                scrollRef.current.scrollTop += 180;
              }
            }}
            className="flex items-center justify-center gap-1.5 text-xs text-[#1565C0] font-semibold bg-blue-50 py-1.5 px-3 rounded-full cursor-pointer animate-bounce mx-auto"
            id="terms_scroll_hint"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Please scroll to the bottom to unlock acceptance</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        )}

        {/* Success Unlocked Indicator */}
        {hasScrolledToBottom && !isChecked && (
          <div className="text-center text-green-600 text-xs font-semibold flex items-center justify-center gap-1.5 py-1 bg-green-50 rounded-lg animate-pulse" id="terms_scroll_unlocked">
            <Check className="w-4 h-4" />
            <span>Terms unlocked. You can now agree to proceed.</span>
          </div>
        )}

        {/* Acceptance Checkbox */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-150 transition-all duration-300">
          <label className="flex items-start gap-2 text-xs text-slate-700 leading-normal font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              id="terms_acceptance_checkbox"
              disabled={!hasScrolledToBottom}
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-[#1565C0] border-slate-300 rounded focus:ring-[#1565C0] disabled:cursor-not-allowed cursor-pointer"
            />
            <span className={!hasScrolledToBottom ? "text-slate-400 cursor-not-allowed" : "text-slate-800"}>
              I have read, understood, and agree to the Zuri Logistics Economy Cargo Terms & Conditions.
            </span>
          </label>
        </div>

        {/* Continue Button */}
        <button
          type="button"
          id="terms_submit_button"
          disabled={!isChecked}
          onClick={onAccept}
          className={`w-full py-3.5 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 shadow-md ${
            isChecked
              ? "bg-gradient-to-r from-[#1565C0] to-[#E53935] hover:opacity-95 text-white transform hover:-translate-y-0.5 cursor-pointer"
              : "bg-slate-200 text-slate-405 cursor-not-allowed text-slate-400"
          }`}
        >
          {isChecked ? "✅ Proceed to Create Booking" : "Read Terms to Unlock"}
        </button>
      </div>
    </motion.div>
  );
};
