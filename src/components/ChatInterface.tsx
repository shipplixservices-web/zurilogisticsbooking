import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, ArrowLeft, MoreVertical, ShieldAlert, ArrowRight, CornerDownLeft, Sparkles, Check, Trash2 } from "lucide-react";
import { Message, BookingData, StepId } from "../types";
import { ZuriLogo } from "./ZuriLogo";

interface ChatInterfaceProps {
  onComplete: (data: Partial<BookingData>) => void;
  savedData?: BookingData | null;
}

const CATEGORY_OPTIONS = [
  { label: "Food Items", icon: "🍛" },
  { label: "Clothes & Fashion", icon: "👕" },
  { label: "Cosmetics & Beauty Products", icon: "💄" },
  { label: "Skincare Products", icon: "🧴" },
  { label: "Supplements", icon: "💊" },
  { label: "Electronics", icon: "⚡" },
];

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onComplete,
  savedData,
}) => {
  // Conversational state
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<StepId>("WELCOME");
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [isBotTyping, setIsBotTyping] = useState(false);
  
  // Accumulated booking values
  const [formValues, setFormValues] = useState<Partial<BookingData>>({
    senderName: "",
    senderPhone: "",
    receiverName: "",
    receiverPhone: "",
    receiverEmail: "",
    receiverAddress: "",
    itemCategory: "",
    otherItemDescription: "",
    termsAccepted: false,
    bookingReference: "",
  });

  // Multi-select categories state
  const [selectedCats, setSelectedCats] = useState<string[]>([]);

  // Sync state if formValues properties change
  useEffect(() => {
    if (formValues.itemCategory) {
      const parsed = formValues.itemCategory.split(", ").map(c => c.trim()).filter(Boolean);
      setSelectedCats(parsed);
    } else {
      setSelectedCats([]);
    }
  }, [formValues.itemCategory]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll on new messages
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isBotTyping]);

  // Sync state if saved data exists
  useEffect(() => {
    const localMsgs = localStorage.getItem("zuri_booking_messages");
    const localValues = localStorage.getItem("zuri_booking_values");
    const localStep = localStorage.getItem("zuri_booking_step");

    if (localMsgs && localValues && localStep) {
      try {
        setMessages(JSON.parse(localMsgs));
        setFormValues(JSON.parse(localValues));
        setCurrentStep(localStep as StepId);
        return;
      } catch (err) {
        console.warn("Could not load complete chat cache", err);
      }
    }

    // Start fresh chat sequence if no local cache
    startConversation();
  }, []);

  // Save progress locally whenever changes occur
  const saveLocalProgress = (
    msgs: Message[],
    values: Partial<BookingData>,
    step: StepId
  ) => {
    localStorage.setItem("zuri_booking_messages", JSON.stringify(msgs));
    localStorage.setItem("zuri_booking_values", JSON.stringify(values));
    localStorage.setItem("zuri_booking_step", step);
  };

  const handleResetChat = () => {
    localStorage.removeItem("zuri_booking_messages");
    localStorage.removeItem("zuri_booking_values");
    localStorage.removeItem("zuri_booking_step");
    localStorage.removeItem("zuri_completed_booking");
    
    setFormValues({
      senderName: "",
      senderPhone: "",
      receiverName: "",
      receiverPhone: "",
      receiverEmail: "",
      receiverAddress: "",
      itemCategory: "",
      otherItemDescription: "",
      termsAccepted: false,
      bookingReference: "",
    });
    setMessages([]);
    setCurrentStep("WELCOME");
    
    // Restart conversation
    setTimeout(() => {
      const welcomeMsg: Message = {
        id: "welcome-bot-" + Date.now(),
        sender: "bot",
        text: "👋 Welcome to Zuri Logistics.\n\nI'll help you create your shipment booking in less than 1 minute.\n\nLet's get started.",
        timestamp: formatTime(new Date()),
      };
      setMessages([welcomeMsg]);
      setIsBotTyping(false);
      
      // Chain to Step 1: Ask Sender Name
      setTimeout(() => {
        const qMsg: Message = {
          id: "q-sender-name-" + Date.now(),
          sender: "bot",
          text: "What is your full name?",
          timestamp: formatTime(new Date()),
        };
        const updated = [welcomeMsg, qMsg];
        setMessages(updated);
        setCurrentStep("SENDER_NAME");
        saveLocalProgress(updated, {
          senderName: "",
          senderPhone: "",
          receiverName: "",
          receiverPhone: "",
          receiverEmail: "",
          receiverAddress: "",
          itemCategory: "",
          otherItemDescription: "",
          termsAccepted: false,
          bookingReference: "",
        }, "SENDER_NAME");
      }, 800);
    }, 200);
  };

  // Fresh onboarding message series
  const startConversation = async () => {
    setIsBotTyping(true);
    
    // Step 0: Welcome Bot Message
    setTimeout(() => {
      const welcomeMsg: Message = {
        id: "welcome-bot",
        sender: "bot",
        text: "👋 Welcome to Zuri Logistics.\n\nI'll help you create your shipment booking in less than 1 minute.\n\nLet's get started.",
        timestamp: formatTime(new Date()),
      };
      
      setMessages([welcomeMsg]);
      setIsBotTyping(false);
      
      // Chain to Step 1: Ask Sender Name
      askSenderName([welcomeMsg]);
    }, 1200);
  };

  const askSenderName = (currentMsgs: Message[]) => {
    setIsBotTyping(true);
    setTimeout(() => {
      const qMsg: Message = {
        id: "q-sender-name",
        sender: "bot",
        text: "What is your full name?",
        timestamp: formatTime(new Date()),
      };
      const updated = [...currentMsgs, qMsg];
      setMessages(updated);
      setCurrentStep("SENDER_NAME");
      setIsBotTyping(false);
      saveLocalProgress(updated, formValues, "SENDER_NAME");
    }, 1000);
  };

  // Helper time formatter (matches professional smartphone chat times)
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Form Validations
  const validateInput = (step: StepId, val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "Response cannot be left empty.";
    }

    switch (step) {
      case "SENDER_NAME":
      case "RECEIVER_NAME":
        if (trimmed.length < 2) {
          return "Please enter a valid full name (at least 2 letters long).";
        }
        return null;

      case "SENDER_PHONE":
      case "RECEIVER_PHONE": {
        const clean = trimmed.replace(/\s+/g, "");
        // Accept valid Nigerian 11-digit patterns starting with 0/234/+234
        // Or general international patterns starting with + and 7 to 15 digits
        const isNigerian = /^(?:\+?234|0)[789][01]\d{8}$/.test(clean);
        const isInternational = /^\+?[1-9]\d{6,14}$/.test(clean);
        if (!isNigerian && !isInternational) {
          return "Please enter a valid phone number (e.g., Nigerian 080XXXXXXXX or international +1XXXXXXXXX)";
        }
        return null;
      }

      case "RECEIVER_EMAIL": {
        // Broad clean email match
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
        if (!isEmail) {
          return "Please enter a valid email address (e.g., name@domain.com)";
        }
        return null;
      }

      case "RECEIVER_ADDRESS":
        if (trimmed.length < 8) {
          return "Please provide a complete address containing street, city and state.";
        }
        return null;

      case "ITEM_DESCRIPTION":
        if (trimmed.length < 3) {
          return "Please write a simple description of the items.";
        }
        return null;

      default:
        return null;
    }
  };

  // Submission handler for user inputs
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    setInputError(null);
    const error = validateInput(currentStep, inputValue);
    if (error) {
      setInputError(error);
      return;
    }

    processUserResponse(inputValue.trim());
  };

  // Core routing state machine
  const processUserResponse = (userText: string) => {
    const timestamp = formatTime(new Date());
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: userText,
      timestamp,
    };

    const nextFormValues = { ...formValues };
    let nextStep: StepId = currentStep;
    let nextBotQuestion = "";

    // Map inputs to corresponding properties
    switch (currentStep) {
      case "SENDER_NAME":
        nextFormValues.senderName = userText;
        nextStep = "SENDER_PHONE";
        nextBotQuestion = "What is your phone number?";
        break;

      case "SENDER_PHONE":
        nextFormValues.senderPhone = userText;
        nextStep = "RECEIVER_NAME";
        nextBotQuestion = "What is the receiver's full name?";
        break;

      case "RECEIVER_NAME":
        nextFormValues.receiverName = userText;
        nextStep = "RECEIVER_PHONE";
        nextBotQuestion = "What is the receiver's phone number?";
        break;

      case "RECEIVER_PHONE":
        nextFormValues.receiverPhone = userText;
        nextStep = "RECEIVER_EMAIL";
        nextBotQuestion = "What is the receiver's email address?";
        break;

      case "RECEIVER_EMAIL":
        nextFormValues.receiverEmail = userText;
        nextStep = "RECEIVER_ADDRESS";
        nextBotQuestion = "What is the receiver's delivery address?";
        break;

      case "RECEIVER_ADDRESS":
        nextFormValues.receiverAddress = userText;
        nextStep = "ITEM_CATEGORY";
        nextBotQuestion = "What items are you shipping today?";
        break;

      case "ITEM_CATEGORY":
        nextFormValues.itemCategory = userText;
        nextStep = "ITEM_DESCRIPTION";
        nextBotQuestion = "Please briefly list the specific items you are shipping.";
        break;

      case "ITEM_DESCRIPTION":
        nextFormValues.otherItemDescription = userText;
        nextStep = "TERMS_AND_CONDITIONS";
        nextBotQuestion = "Review Terms & Conditions";
        break;

      default:
        break;
    }

    setFormValues(nextFormValues);
    setInputValue("");
    setInputError(null);

    // Save state and schedule typing transition
    const withUserMsg = [...messages, userMsg];
    setMessages(withUserMsg);
    saveLocalProgress(withUserMsg, nextFormValues, nextStep);

    // Trigger sequential Typing animation
    if (nextStep === "TERMS_AND_CONDITIONS") {
      setIsBotTyping(true);
      setTimeout(() => {
        const transitionMsg: Message = {
          id: `bot-final-${Date.now()}`,
          sender: "bot",
          text: `Got it! Excellent job. I've gathered all your cargo details. Let's proceed to review the Terms & Conditions next.`,
          timestamp: formatTime(new Date()),
        };
        const endList = [...withUserMsg, transitionMsg];
        setMessages(endList);
        setIsBotTyping(false);
        setCurrentStep("TERMS_AND_CONDITIONS");
        saveLocalProgress(endList, nextFormValues, "TERMS_AND_CONDITIONS");
      }, 1200);
    } else {
      setIsBotTyping(true);
      setTimeout(() => {
        const botMsg: Message = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: nextBotQuestion,
          timestamp: formatTime(new Date()),
        };
        const newList = [...withUserMsg, botMsg];
        setMessages(newList);
        setIsBotTyping(false);
        setCurrentStep(nextStep);
        saveLocalProgress(newList, nextFormValues, nextStep);
      }, 1200);
    }
  };

  // Step back / edit logic
  const handleBack = () => {
    let prevStep: StepId = "SENDER_NAME";
    
    switch (currentStep) {
      case "SENDER_PHONE":
        prevStep = "SENDER_NAME";
        break;
      case "RECEIVER_NAME":
        prevStep = "SENDER_PHONE";
        break;
      case "RECEIVER_PHONE":
        prevStep = "RECEIVER_NAME";
        break;
      case "RECEIVER_EMAIL":
        prevStep = "RECEIVER_PHONE";
        break;
      case "RECEIVER_ADDRESS":
        prevStep = "RECEIVER_EMAIL";
        break;
      case "ITEM_CATEGORY":
        prevStep = "RECEIVER_ADDRESS";
        break;
      case "ITEM_DESCRIPTION":
        prevStep = "ITEM_CATEGORY";
        break;
      case "TERMS_AND_CONDITIONS":
        prevStep = "ITEM_DESCRIPTION";
        break;
      default:
        return;
    }

    setCurrentStep(prevStep);
    
    // Roll back message list slightly (remove last Q and User Response)
    if (messages.length >= 2) {
      const trimmedMsgs = messages.slice(0, -2);
      setMessages(trimmedMsgs);
      saveLocalProgress(trimmedMsgs, formValues, prevStep);
    }
  };

  const toggleCatSelection = (label: string) => {
    setSelectedCats((prev) => {
      if (prev.includes(label)) {
        return prev.filter((c) => c !== label);
      } else {
        return [...prev, label];
      }
    });
  };

  const handleConfirmCategories = () => {
    if (selectedCats.length === 0) return;
    const categoriesText = selectedCats.join(", ");
    processUserResponse(categoriesText);
  };

  // Terms agreement launcher
  const handleOpenTerms = () => {
    onComplete(formValues);
  };

  // Convert current state to numerical completion percentage (Linear progress)
  const getProgressPercentage = () => {
    const stepsList: StepId[] = [
      "WELCOME",
      "SENDER_NAME",
      "SENDER_PHONE",
      "RECEIVER_NAME",
      "RECEIVER_PHONE",
      "RECEIVER_EMAIL",
      "RECEIVER_ADDRESS",
      "ITEM_CATEGORY",
      "ITEM_DESCRIPTION",
      "TERMS_AND_CONDITIONS",
    ];
    let idx = stepsList.indexOf(currentStep);
    if (idx === -1) idx = 0;
    
    return Math.min(100, Math.round((idx / 9) * 100));
  };

  const getStepMeta = () => {
    switch (currentStep) {
      case "WELCOME":
      case "SENDER_NAME":
        return { name: "SENDER NAME", current: 1, total: 8 };
      case "SENDER_PHONE":
        return { name: "SENDER PHONE", current: 2, total: 8 };
      case "RECEIVER_NAME":
        return { name: "RECEIVER NAME", current: 3, total: 8 };
      case "RECEIVER_PHONE":
        return { name: "RECEIVER PHONE", current: 4, total: 8 };
      case "RECEIVER_EMAIL":
        return { name: "RECEIVER EMAIL", current: 5, total: 8 };
      case "RECEIVER_ADDRESS":
        return { name: "DELIVERY ADDRESS", current: 6, total: 8 };
      case "ITEM_CATEGORY":
        return { name: "CARGO CATEGORY", current: 7, total: 8 };
      case "ITEM_DESCRIPTION":
        return { name: "CARGO DESCRIPTION", current: 8, total: 8 };
      case "TERMS_AND_CONDITIONS":
        return { name: "TERMS & CONDITIONS", current: 8, total: 8 };
      default:
        return { name: "SHIPMENT BOOKING", current: 1, total: 8 };
    }
  };

  const progressPct = getProgressPercentage();
  const stepMeta = getStepMeta();

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden" id="chat_main_interface">
      {/* Dynamic Progress indicator header */}
      <div className="w-full bg-slate-100 h-1 shrink-0 relative" id="progress_line_container">
        <motion.div
          className="h-full bg-gradient-to-r from-[#1565C0] to-[#E53935]"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Styled Dark Blue Header Status Bar */}
      <div className="bg-[#0B3C7B] text-white py-3.5 px-4 flex items-center justify-between shrink-0 shadow-md relative z-10" id="chat_status_header">
        <div className="flex items-center gap-3">
          {/* Back Navigation Arrow */}
          {currentStep !== "SENDER_NAME" && currentStep !== "WELCOME" && (
            <button
              onClick={handleBack}
              className="p-1 rounded-full hover:bg-white/10 transition-all text-white -ml-1 cursor-pointer"
              title="Edit previous answer"
              id="chat_back_btn"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
          )}

          {/* Generic Logistics Avatar Box */}
          <div className="relative border border-white/20 bg-white/10 rounded-full p-1" id="avatar_box_officer">
            <ZuriLogo showText={false} size="sm" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border border-[#0B3C7B] rounded-full animate-pulse" />
          </div>

          {/* Name & Subtitles */}
          <div className="flex flex-col select-none" id="avatar_subtitle_texts">
            <span className="font-bold text-sm tracking-tight text-white leading-tight">
              Zuri Logistics
            </span>
            <div className="flex items-center gap-1 mt-0.5 text-[10px] text-blue-100 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Online • Replies in seconds</span>
            </div>
          </div>
        </div>

        {/* Clear/Reset Action Button */}
        <button
          onClick={handleResetChat}
          className="p-2 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
          title="Clear progress and start fresh"
          id="chat_clear_btn"
        >
          <Trash2 className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Step Info Status Sub-Bar */}
      <div className="bg-[#F8FAFC] border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between shrink-0 z-10 select-none" id="chat_sub_status_bar">
        <span className="text-[10px] font-extrabold tracking-wider text-[#0B3C7B] uppercase font-sans">
          {stepMeta.name}
        </span>
        <span className="text-[10px] font-bold text-slate-500 font-mono">
          Step {stepMeta.current} of {stepMeta.total}
        </span>
      </div>

      {/* Main Conversation Canvas styled with a clean slate background */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4 relative bg-slate-50"
        id="chat_canvas_messages_stream"
      >
        <div className="relative space-y-4 z-10" id="chat_scroll_anchor">
          {/* Header introduction shield info card */}
          <div className="p-3 bg-blue-50/90 border border-blue-100 rounded-xl max-w-sm mx-auto text-center shadow-sm" id="logistic_intro_card_head">
            <p className="text-[11px] text-slate-600 flex items-center justify-center gap-1.5 font-sans leading-relaxed">
              <ShieldAlert className="w-3.5 h-3.5 text-[#1565C0] shrink-0" />
              <span>Secure Booking Channel to Zuri Logistics Economy Hub</span>
            </p>
          </div>

          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isBot = msg.sender === "bot";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className={`flex ${isBot ? "justify-start" : "justify-end"}`}
                  id={`msg_block_${msg.id}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 shadow-sm relative ${
                      isBot
                        ? "bg-white text-slate-800 rounded-tl-none border border-slate-100/80"
                        : "bg-gradient-to-r from-[#1565C0] to-[#0d47a1] text-white rounded-tr-none"
                    }`}
                  >
                    {/* Message content */}
                    <p className="text-[13px] whitespace-pre-wrap leading-relaxed select-text font-sans">
                      {msg.text}
                    </p>

                    {/* Timeline Stamp indicator */}
                    <div className="text-[9px] text-right mt-1.5 opacity-50 font-mono select-none flex justify-end items-center gap-1">
                      <span>{msg.timestamp}</span>
                      {!isBot && <Check className="w-3.5 h-3.5 text-blue-200" />}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Typing bubbles dynamic state */}
          {isBotTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
              id="typing_bubble_overlay"
            >
              <div className="bg-white rounded-2xl rounded-tl-none px-4 py-3 border border-slate-100 shadow-sm flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-mono tracking-wide mr-1 select-none">
                  Zuri Logistics is typing
                </span>
                <div className="flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1565C0] animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E53935] animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1565C0] animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </motion.div>
          )}

          {/* Auto scroll anchor */}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Bottom Interactive Area - Changes depending on exact user step */}
      <div className="p-3 border-t border-slate-200/60 bg-white shrink-0 z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.03)]" id="bottom_chat_forms">
        <AnimatePresence mode="wait">
          {currentStep === "TERMS_AND_CONDITIONS" ? (
            /* Review Terms Trigger button */
            <motion.div
              key="terms-action"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="py-1"
              id="review_terms_action_form"
            >
              <button
                type="button"
                id="review_terms_clickable"
                onClick={handleOpenTerms}
                className="w-full py-3.5 px-4 rounded-xl text-white font-bold text-sm bg-gradient-to-r from-[#1565C0] to-[#E53935] hover:opacity-95 shadow-md flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5 transition-all duration-200"
              >
                <span>Continue to Terms & Conditions</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ) : currentStep === "ITEM_CATEGORY" ? (
            /* Interactive grid of Category capsules supporting Multi-Selection */
            <motion.div
              key="category-capsules-multi"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-4 p-1"
              id="category_picker_grid_container"
            >
              <div className="grid grid-cols-2 gap-2.5" id="category_picker_grid">
                {CATEGORY_OPTIONS.map((cat) => {
                  const isSelected = selectedCats.includes(cat.label);
                  return (
                    <button
                      key={cat.label}
                      type="button"
                      id={`cat-btn-${cat.label.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase()}`}
                      onClick={() => toggleCatSelection(cat.label)}
                      className={`py-3 px-3.5 rounded-xl border-2 text-xs font-bold text-left flex items-center justify-between gap-2.5 transition-all duration-200 cursor-pointer active:scale-95 ${
                        isSelected
                          ? "border-[#1565C0] bg-blue-50/70 text-[#1565C0] shadow-sm"
                          : "border-slate-200 bg-slate-50/65 text-slate-700 hover:border-slate-350 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-base select-none">{cat.icon}</span>
                        <span className="truncate text-[11px]">{cat.label}</span>
                      </div>
                      <div
                        className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-[#1565C0] border-[#1565C0] text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white stroke-[3.5]" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-col gap-1">
                <button
                  type="button"
                  id="confirm_categories_btn"
                  onClick={handleConfirmCategories}
                  disabled={selectedCats.length === 0}
                  className="w-full py-3 px-4 rounded-xl text-white font-bold text-sm bg-gradient-to-r from-[#1565C0] to-[#E53935] hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex items-center justify-center gap-2 cursor-pointer transform enabled:hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {selectedCats.length === 0 && (
                  <span className="text-[10px] text-slate-400 font-medium text-center">
                    Select at least one category to continue
                  </span>
                )}
              </div>
            </motion.div>
          ) : (
            /* Traditional inputs for sender details, email formats, text fields */
            <motion.form
              key="standard-form-keyboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleSubmit}
              className="flex flex-col gap-2"
              id="keyboard_input_form"
            >
              {inputError && (
                <div className="text-xs text-[#E53935] font-semibold flex items-center gap-1 bg-red-50 py-1.5 px-2.5 rounded-lg border border-red-100" id="prompt-error-display">
                  <span>⚠️ {inputError}</span>
                </div>
              )}

              <div className="flex gap-2 items-end">
                {currentStep === "RECEIVER_ADDRESS" || currentStep === "ITEM_DESCRIPTION" ? (
                  /* Address & Item list uses multiline textarea size for large format */
                  <textarea
                    ref={textareaRef as any}
                    id={currentStep === "RECEIVER_ADDRESS" ? "address_textarea_input" : "item_description_textarea_input"}
                    rows={currentStep === "ITEM_DESCRIPTION" ? 3 : 2}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={
                      currentStep === "RECEIVER_ADDRESS"
                        ? "Enter complete delivery address..."
                        : "e.g., Rice, Garri, Palm Oil, Clothes, Shoes"
                    }
                    className="flex-1 rounded-xl border border-slate-250 bg-slate-50/65 focus:bg-white focus:ring-2 focus:ring-[#1565C0] focus:border-[#1565C0] p-3 text-xs leading-relaxed text-slate-800 placeholder-slate-400 font-medium resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                      }
                    }}
                  />
                ) : (
                  /* Standard text / email / tel input */
                  <input
                    ref={inputRef}
                    id="chat_standard_text_field"
                    type={
                      currentStep === "SENDER_PHONE" || currentStep === "RECEIVER_PHONE"
                        ? "tel"
                        : currentStep === "RECEIVER_EMAIL"
                        ? "email"
                        : "text"
                    }
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={
                      currentStep === "SENDER_NAME"
                        ? "What is your full name?"
                        : currentStep === "SENDER_PHONE"
                        ? "e.g., +234 803 123 4567"
                        : currentStep === "RECEIVER_NAME"
                        ? "What is the receiver's full name?"
                        : currentStep === "RECEIVER_PHONE"
                        ? "e.g., +234 812 345 6789"
                        : currentStep === "RECEIVER_EMAIL"
                        ? "e.g., business@domain.com"
                        : "Type your message..."
                    }
                    className="flex-1 rounded-xl h-12 border border-slate-250 bg-slate-50/65 focus:bg-white focus:ring-2 focus:ring-[#1565C0] focus:border-[#1565C0] px-4 text-xs font-medium text-slate-800 placeholder-slate-400"
                  />
                )}

                {/* Styled Submit arrow button */}
                <button
                  type="submit"
                  id="chat_send_button"
                  className="w-12 h-12 shrink-0 bg-[#1565C0] hover:bg-[#0d47a1] text-white rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={!inputValue.trim()}
                >
                  <Send className="w-4 h-4 rotate-45 transform -translate-x-[1px] translate-y-[1px]" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Beautiful Footer matching the reference mockup */}
        <div className="flex justify-between items-center mt-2.5 pt-2 px-1 text-[10.5px] text-slate-400 border-t border-slate-100 select-none" id="mockup_widget_footer">
          <span className="flex items-center gap-1">
            🔒 Secure consolidated cargo channel
          </span>
          <span className="font-semibold text-slate-500">
            Zuri Logistics® Live AI
          </span>
        </div>
      </div>
    </div>
  );
};
