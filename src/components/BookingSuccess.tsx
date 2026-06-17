import React, { useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Copy, Check, MessageSquare, RefreshCw, Smartphone, Mail, MapPin, Package, User } from "lucide-react";
import { BookingData } from "../types";

interface BookingSuccessProps {
  booking: BookingData;
  onReset: () => void;
}

export const BookingSuccess: React.FC<BookingSuccessProps> = ({
  booking,
  onReset,
}) => {
  const [copied, setCopied] = useState(false);

  // Generate exact WhatsApp message template
  const getWhatsAppMessage = () => {
    return `Hello Zuri Logistics,

I would like to proceed with my Economy Cargo shipment booking.

Booking Reference:
${booking.bookingReference}

Sender Name:
${booking.senderName}

Phone:
${booking.senderPhone}

Receiver Name:
${booking.receiverName}

Receiver Phone:
${booking.receiverPhone}

Receiver Email:
${booking.receiverEmail}

Receiver Address:
${booking.receiverAddress}

Item Categories:
${booking.itemCategory}

Specific Items:
${booking.otherItemDescription || "N/A"}

I confirm that I have reviewed and accepted the Zuri Logistics Economy Cargo Terms & Conditions.

Please assist me with the next shipment processing steps.`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getWhatsAppMessage());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppRedirect = () => {
    const message = getWhatsAppMessage();
    const encoded = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=2347085965047&text=${encoded}`;
    window.open(whatsappUrl, "_blank", "noreferrer");
  };

  // Barcode lines generator for realistic boarding-pass look
  const barcodeLines = Array.from({ length: 48 }, (_, i) => {
    const isWide = (i * 7 + 13) % 4 === 0 || (i * 13 + 5) % 6 === 0;
    const isMedium = i % 3 === 0;
    const width = isWide ? "w-[3px]" : isMedium ? "w-[2px]" : "w-[1px]";
    const opacity = (i * 3 + 2) % 5 === 0 ? "opacity-30" : "opacity-90";
    return <div key={i} className={`bg-slate-800 h-10 ${width} ${opacity}`} />;
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="flex flex-col gap-6 p-1 max-w-full"
      id="booking_success_wrapper"
    >
      {/* Success Banner */}
      <div className="text-center space-y-2 py-2" id="success_banner_header">
        <div className="inline-flex justify-center items-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 150 }}
            className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center border border-green-200"
          >
            <CheckCircle2 className="w-12 h-12 text-green-500 fill-green-5" />
          </motion.div>
        </div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight" id="success_title">
          ✅ Booking Created Successfully
        </h2>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Your booking information has been prepared and is ready for final processing.
        </p>
      </div>

      {/* Styled Cargo Luggage/Boarding Tag */}
      <div className="relative bg-white rounded-2xl border border-dashed border-slate-350 shadow-xl overflow-hidden font-sans" id="success_receipt_ticket">
        {/* Color accents */}
        <div className="h-2 bg-gradient-to-r from-[#1565C0] via-[#E53935] to-[#1565C0] w-full" />
        
        <div className="p-5 space-y-4">
          {/* Booking Ref Badge */}
          <div className="flex justify-between items-start items-center p-3 rounded-xl bg-slate-50 border border-slate-100" id="ticket_ref_header">
            <div>
              <p className="text-[10px] font-mono tracking-widest text-[#1565C0] font-bold uppercase leading-none">
                Booking Reference
              </p>
              <p className="text-sm font-extrabold font-mono text-[#E53935] mt-1 tracking-wider select-all" id="reference_num_label">
                {booking.bookingReference}
              </p>
            </div>
            <button
              onClick={handleCopy}
              className={`p-2 rounded-lg border transition-all duration-200 ${
                copied
                  ? "bg-green-50 border-green-200 text-green-600"
                  : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
              }`}
              title="Copy WhatsApp Message"
              id="copy_ticket_btn"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {/* Ticket Stats Details */}
          <div className="grid grid-cols-2 gap-4 border-b border-dashed border-slate-150 pb-4 text-xs">
            <div id="service_class_box">
              <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wide">Service Class</span>
              <p className="font-bold text-slate-800 font-sans mt-0.5">Economy Cargo Express</p>
            </div>
            <div id="est_timeframe_box">
              <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wide">Est. Delivery</span>
              <p className="font-bold text-[#1565C0] font-sans mt-0.5">2 - 3 Weeks</p>
            </div>
          </div>

          {/* Sender & Receiver Info Rows */}
          <div className="space-y-3 pt-1 text-xs">
            {/* Sender */}
            <div className="flex gap-2.5 items-start" id="row_sender">
              <div className="p-1.5 rounded bg-blue-50 text-[#1565C0]">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className="text-[9px] text-slate-400 uppercase tracking-wide">Sender</span>
                <p className="font-semibold text-slate-700">{booking.senderName}</p>
                <p className="text-[11px] text-slate-500 font-mono">{booking.senderPhone}</p>
              </div>
            </div>

            {/* Receiver */}
            <div className="flex gap-2.5 items-start" id="row_receiver">
              <div className="p-1.5 rounded bg-red-50 text-[#E53935]">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className="text-[9px] text-slate-400 uppercase tracking-wide">Receiver</span>
                <p className="font-bold text-slate-800">{booking.receiverName}</p>
                <div className="flex flex-col gap-0.5 text-[11px] text-slate-500 font-mono mt-0.5">
                  <span className="flex items-center gap-1"><Smartphone className="w-3 h-3 text-slate-400" /> {booking.receiverPhone}</span>
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {booking.receiverEmail}</span>
                  <span className="flex items-start gap-1 mt-0.5"><MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" /> <span className="text-slate-600 font-sans leading-tight">{booking.receiverAddress}</span></span>
                </div>
              </div>
            </div>

            {/* Shipment Item */}
            <div className="flex gap-2.5 items-start border-t border-dashed border-slate-150 pt-3" id="row_items_desc">
              <div className="p-1.5 rounded bg-amber-50 text-amber-600">
                <Package className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 space-y-2">
                <span className="text-[9px] text-slate-400 uppercase tracking-wide block">Cargo Content</span>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Selected Categories:</span>
                  <p className="font-bold text-slate-800 text-[12px]">{booking.itemCategory}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Specific Items:</span>
                  <p className="font-semibold text-slate-700 text-[12px] leading-relaxed whitespace-pre-line bg-slate-50/50 p-2 rounded-lg border border-slate-100">
                    {booking.otherItemDescription || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Boarding tag dashed punch card holes */}
        <div className="absolute left-[-10px] top-[43%] w-5 h-5 rounded-full bg-slate-100 border-r border-slate-350 z-10" />
        <div className="absolute right-[-10px] top-[43%] w-5 h-5 rounded-full bg-slate-100 border-l border-slate-350 z-10" />

        {/* Barcode Segment footer */}
        <div className="bg-slate-50 border-t border-dashed border-slate-150 p-4 flex flex-col items-center gap-2" id="ticket_barcode_footer">
          <div className="flex items-center justify-center gap-[1px]">
            {barcodeLines}
          </div>
          <span className="text-[10px] text-slate-500 font-mono tracking-widest text-center">
            {booking.bookingReference}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 flex flex-col" id="success_action_buttons">
        {/* WhatsApp Button */}
        <button
          onClick={handleWhatsAppRedirect}
          className="w-full py-4 px-6 rounded-xl text-white font-bold bg-[#25D366] hover:bg-[#20ba59] transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2.5 text-base cursor-pointer transform hover:-translate-y-0.5"
          id="whatsapp_submit_btn"
        >
          <MessageSquare className="w-5 h-5 fill-white" />
          <span>Continue on WhatsApp</span>
        </button>

        {/* Start Another Booking */}
        <button
          onClick={onReset}
          className="w-full py-3 px-6 rounded-xl text-slate-600 font-semibold bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all duration-200 flex items-center justify-center gap-2 text-xs cursor-pointer"
          id="create_another_booking_btn"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Book Another Cargo Shipment</span>
        </button>
      </div>
    </motion.div>
  );
};
