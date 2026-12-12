import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Send,
  Copy,
  Check,
  ExternalLink,
  CheckCircle2,
  MessageSquare,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { PageShell } from './PageShell';

interface ContactFormData {
  name: string;
  email: string;
  mobile: string;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  mobile?: string;
  message?: string;
}

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    mobile: '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState<ContactFormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCopiedMessage, setIsCopiedMessage] = useState(false);

  const validateContactForm = (): boolean => {
    const errors: ContactFormErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    const digitsOnly = formData.mobile.replace(/[\s\-().+]/g, '');
    if (!formData.mobile.trim() || !/^\d{7,15}$/.test(digitsOnly)) {
      errors.mobile = 'Please enter a valid mobile number (7–15 digits).';
    }
    if (!formData.message.trim() || formData.message.trim().length < 5) {
      errors.message = 'Please enter your message (at least 5 characters).';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateContactForm()) return;
    setIsSubmitted(true);
  };

  const handleResetContact = () => {
    setFormData({ name: '', email: '', mobile: '', message: '' });
    setFormErrors({});
    setIsSubmitted(false);
    setIsCopiedMessage(false);
  };

  const formattedSubmissionText = `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\nMobile No: ${formData.mobile.trim()}\n\nMessage:\n${formData.message.trim()}`;

  const mailtoHref = `mailto:sonikapil929@gmail.com?subject=${encodeURIComponent(
    `JSONexa Inquiry from ${formData.name.trim()}`
  )}&body=${encodeURIComponent(formattedSubmissionText)}`;

  const handleCopySubmission = () => {
    navigator.clipboard.writeText(formattedSubmissionText);
    setIsCopiedMessage(true);
    setTimeout(() => setIsCopiedMessage(false), 2000);
  };

  return (
    <PageShell
      eyebrow="Contact Us"
      title="Get in touch with the JSONexa team"
      subtitle="Share feedback, report a JSON parsing edge case, or request a new conversion format. Fill out the form below to prepare and send your inquiry."
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Left Info Column */}
        <aside className="lg:col-span-2 space-y-4">
          <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] space-y-4">
            <h2 className="font-display font-bold text-base text-[#18181B] dark:text-[#FAFAFA]">
              How we can help
            </h2>
            <ul className="space-y-3 text-sm text-[#52525B] dark:text-[#D4D4D8]">
              <li className="flex items-start gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0 mt-0.5" />
                <span>Report syntax repair edge cases, JSONPath filter bugs, or export issues.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#C81E3D] dark:text-[#FB7185] shrink-0 mt-0.5" />
                <span>Inquiries prepared here can be sent directly via email or copied cleanly.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                <span>Please avoid pasting sensitive production API keys or private secrets into messages.</span>
              </li>
            </ul>
            <div className="pt-3 border-t border-[#E4DFD5] dark:border-[#323238] text-xs space-y-1">
              <span className="text-[#71717A] dark:text-[#A1A1AA] block font-semibold">
                Direct Support Email
              </span>
              <a
                href="mailto:sonikapil929@gmail.com"
                className="font-mono font-medium text-[#C81E3D] dark:text-[#FB7185] hover:underline break-all"
              >
                sonikapil929@gmail.com
              </a>
            </div>
          </div>
        </aside>

        {/* Right Form Column */}
        <section className="lg:col-span-3 p-5 sm:p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238]">
          {isSubmitted ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-[#065F46] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0">
                  <h2 className="font-display font-bold text-sm text-[#15803D] dark:text-[#34D399]">
                    Thank you, {formData.name.trim()}!
                  </h2>
                  <p className="text-xs text-[#166534] dark:text-[#A7F3D0]">
                    Your inquiry is ready. Send it directly via your email app or copy the details below.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border border-[#E4DFD5] dark:border-[#323238] p-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block">Name</span>
                    <span className="text-[#18181B] dark:text-[#FAFAFA] font-medium">{formData.name.trim()}</span>
                  </div>
                  <div>
                    <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block">Email</span>
                    <span className="text-[#18181B] dark:text-[#FAFAFA] font-medium break-all">
                      {formData.email.trim()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block">Mobile No</span>
                    <span className="text-[#18181B] dark:text-[#FAFAFA] font-mono font-medium">
                      {formData.mobile.trim()}
                    </span>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#E4DFD5] dark:border-[#323238]">
                  <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block mb-1">Message</span>
                  <p className="text-[#18181B] dark:text-[#FAFAFA] whitespace-pre-wrap break-words">
                    {formData.message.trim()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white text-xs font-semibold transition-colors shadow-xs whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Email App</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySubmission}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isCopiedMessage ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                      <span className="text-[#15803D] dark:text-[#34D399]">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Details</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResetContact}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Send Another
                </button>
              </div>
            </div>
          ) : (
            <form id="contact-us-form" onSubmit={handleContactSubmit} noValidate className="space-y-4">
              <h2 className="font-display font-bold text-lg text-[#18181B] dark:text-[#FAFAFA]">
                Send us a message
              </h2>

              {/* Name */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1.5"
                >
                  Name <span className="text-[#C81E3D] dark:text-[#FB7185]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
                  <input
                    id="contact-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, name: e.target.value }));
                      if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Enter your full name"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-base md:text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors ${
                      formErrors.name ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                    }`}
                  />
                </div>
                {formErrors.name && (
                  <p className="mt-1 text-xs font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.name}</p>
                )}
              </div>

              {/* Email & Mobile No */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1.5"
                  >
                    Email <span className="text-[#C81E3D] dark:text-[#FB7185]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, email: e.target.value }));
                        if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-base md:text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors ${
                        formErrors.email ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                      }`}
                    />
                  </div>
                  {formErrors.email && (
                    <p className="mt-1 text-xs font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-mobile"
                    className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1.5"
                  >
                    Mobile No <span className="text-[#C81E3D] dark:text-[#FB7185]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
                    <input
                      id="contact-mobile"
                      type="tel"
                      value={formData.mobile}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, mobile: e.target.value }));
                        if (formErrors.mobile) setFormErrors((prev) => ({ ...prev, mobile: undefined }));
                      }}
                      placeholder="+91 98765 43210"
                      className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-base md:text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors ${
                        formErrors.mobile ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                      }`}
                    />
                  </div>
                  {formErrors.mobile && (
                    <p className="mt-1 text-xs font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.mobile}</p>
                  )}
                </div>
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1.5"
                >
                  Message <span className="text-[#C81E3D] dark:text-[#FB7185]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={formData.message}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, message: e.target.value }));
                    if (formErrors.message) setFormErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Write your message, feedback, or issue details..."
                  className={`w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-base md:text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors resize-none ${
                    formErrors.message ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                  }`}
                />
                {formErrors.message && (
                  <p className="mt-1 text-xs font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.message}</p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleResetContact}
                  className="px-4 py-2 rounded-xl border border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Clear Form
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </PageShell>
  );
};
