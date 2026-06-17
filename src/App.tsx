import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChatInterface } from "./components/ChatInterface";
import { TermsAndConditions } from "./components/TermsAndConditions";
import { BookingSuccess } from "./components/BookingSuccess";
import { ZuriLogo } from "./components/ZuriLogo";
import { BookingData } from "./types";
import { ShieldCheck, Sparkles, Globe, Plane, Navigation, CheckSquare, BadgeCheck } from "lucide-react";

export default function App() {
  const [viewState, setViewState] = useState<"chat" | "terms" | "success">("chat");
  const [booking, setBooking] = useState<BookingData | null>(null);

  // Load existing session values on mount
  useEffect(() => {
    // Check if there's a finalized booking that hasn't been reset
    const savedBooking = localStorage.getItem("zuri_completed_booking");
    if (savedBooking) {
      try {
        const parsed = JSON.parse(savedBooking);
        setBooking(parsed);
        setViewState("success");
      } catch (err) {
        console.warn("Stale booking receipt could not be parsed.", err);
      }
    }
  }, []);

  const handleChatComplete = (partialData: Partial<BookingData>) => {
    // Save partial answers to state
    const incompleteBooking: BookingData = {
      senderName: partialData.senderName || "",
      senderPhone: partialData.senderPhone || "",
      receiverName: partialData.receiverName || "",
      receiverPhone: partialData.receiverPhone || "",
      receiverEmail: partialData.receiverEmail || "",
      receiverAddress: partialData.receiverAddress || "",
      itemCategory: partialData.itemCategory || "",
      otherItemDescription: partialData.otherItemDescription || "",
      termsAccepted: false,
      bookingReference: "",
      timestamp: Date.now(),
    };
    
    setBooking(incompleteBooking);
    setViewState("terms");
  };

  const handleAcceptTerms = () => {
    if (!booking) return;

    // Generate accurate reference string ZURI-YYYYMMDD-XXXX
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit code
    const reference = `ZURI-${year}${month}${day}-${randomSuffix}`;

    const completeBooking: BookingData = {
      ...booking,
      termsAccepted: true,
      bookingReference: reference,
      timestamp: Date.now(),
    };

    // Commit finalized booking state locally
    setBooking(completeBooking);
    localStorage.setItem("zuri_completed_booking", JSON.stringify(completeBooking));

    // Scrub chat cache so next session is squeaky clean
    localStorage.removeItem("zuri_booking_messages");
    localStorage.removeItem("zuri_booking_values");
    localStorage.removeItem("zuri_booking_step");

    // Advance viewport
    setViewState("success");
  };

  const handleReset = () => {
    // Scrub success record to invite another flow
    localStorage.removeItem("zuri_completed_booking");
    setBooking(null);
    setViewState("chat");
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#f8fafc] to-[#eef2f7] flex flex-col items-center justify-start pt-10 sm:pt-[60px] md:pt-[100px] pb-12 px-4 relative font-sans antialiased"
      id="app_root_viewport"
    >
      {/* Decorative Brand Vectors and Ambient Glowing Blurs (Subtle) */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-[#E53935]/3 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-[#1565C0]/4 to-transparent blur-3xl pointer-events-none" />

      {/* Decorative Logistics Vector lines & grids overlay */}
      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(ellipse at center, #010101 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Brand Header Panel - Positioned cleanly above the Web Card */}
      <div className="w-full max-w-[700px] mb-8 text-center select-none relative z-10" id="brand_main_web_header">
        <div className="flex items-center justify-center gap-2 mb-2" id="brand_web_logo_container">
          <ZuriLogo size="md" />
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#0B3C7B] font-display">
          Zuri Logistics Booking Form
        </h1>
        <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
          Fast, secure economy cargo shipment bookings managed by intelligent routing
        </p>
      </div>

      {/* Center Interaction Container Frame (Properly spaced, SaaS Web App Card Style) */}
      <div className="w-full max-w-[700px] h-[680px] max-h-[82vh] min-h-[500px] flex flex-col relative z-10" id="interaction_viewport_pane">
        {/* Premium Booking Card */}
        <div className="w-full h-full bg-white rounded-2xl border border-slate-200/80 shadow-[0_24px_50px_rgba(11,60,123,0.08)] flex flex-col overflow-hidden transition-all duration-300" id="booking_form_main_card">
          
          {/* Active Rendered Views - Multiplex transitions */}
          <div className="flex-1 relative overflow-hidden flex flex-col" id="multiplex_viewport_views">
            <AnimatePresence mode="wait">
              {viewState === "chat" && (
                <motion.div
                  key="chat-panel"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex flex-col"
                >
                  <ChatInterface onComplete={handleChatComplete} />
                </motion.div>
              )}

              {viewState === "terms" && booking && (
                <motion.div
                  key="terms-panel"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-white"
                >
                  <TermsAndConditions
                    onAccept={handleAcceptTerms}
                    senderName={booking.senderName}
                  />
                </motion.div>
              )}

              {viewState === "success" && booking && (
                <motion.div
                  key="success-panel"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0 overflow-y-auto p-4 bg-white scrollbar-none"
                >
                  <BookingSuccess booking={booking} onReset={handleReset} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
