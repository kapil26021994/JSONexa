import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  Landmark,
  MessageSquare,
  Info,
  Award,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Send,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';

export type FooterTab = 'about' | 'privacy' | 'terms' | 'contact';

interface FooterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: FooterTab;
}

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

export const FooterModal: React.FC<FooterModalProps> = ({ isOpen, onClose, initialTab }) => {
  const [activeTab, setActiveTab] = useState<FooterTab>(initialTab);
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    mobile: '',
    message: ''
  });
  const [formErrors, setFormErrors] = useState<ContactFormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCopiedMessage, setIsCopiedMessage] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setFormErrors({});
      setIsSubmitted(false);
      setIsCopiedMessage(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FFFFFF] dark:bg-[#18181B] border border-[#E4DFD5] dark:border-[#323238] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E4DFD5] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#222226]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#FFF1F2] dark:bg-[#3B0D18] text-[#C81E3D] dark:text-[#FB7185] border border-[#FECDD3] dark:border-[#881337] shrink-0">
              {activeTab === 'about' && <Info className="w-5 h-5" />}
              {activeTab === 'privacy' && <Shield className="w-5 h-5" />}
              {activeTab === 'terms' && <Landmark className="w-5 h-5" />}
              {activeTab === 'contact' && <MessageSquare className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base text-[#18181B] dark:text-[#FAFAFA] truncate">
                {activeTab === 'about' && 'About JSONexa'}
                {activeTab === 'privacy' && 'Privacy Policy'}
                {activeTab === 'terms' && 'Terms & Conditions'}
                {activeTab === 'contact' && 'Contact Us'}
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] truncate">
                {activeTab === 'about' && 'The Ultimate JSON Workspace'}
                {activeTab === 'privacy' && 'How we keep your payloads 100% private'}
                {activeTab === 'terms' && 'Simple open-source terms of use'}
                {activeTab === 'contact' && 'Send us your feedback, questions, or feature ideas'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#71717A] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons Navigation */}
        <div className="flex border-b border-[#E4DFD5] dark:border-[#323238] bg-[#F3EFE8] dark:bg-[#1E1E22] px-3 sm:px-4 py-2 gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('about')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'about'
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
            }`}
          >
            About
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
            }`}
          >
            Privacy Policy
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'terms'
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
            }`}
          >
            Terms &amp; Conditions
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'contact'
                ? 'bg-[#C81E3D] dark:bg-[#E11D48] text-white shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]'
            }`}
          >
            Contact Us
          </button>
        </div>

        {/* Content Section - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 text-sm text-[#52525B] dark:text-[#D4D4D8] leading-relaxed scroll-smooth">
          {/* ABOUT TAB */}
          {activeTab === 'about' && (
            <div className="space-y-4">
              <p>
                <strong className="text-[#18181B] dark:text-[#FAFAFA]">JSONexa</strong> is a state-of-the-art interactive workspace built specifically for engineers, data analysts, and software developers who interact with JSON formatted data daily.
              </p>
              <h4 className="font-display font-bold text-[#18181B] dark:text-[#FAFAFA] text-base mt-4">Key Capabilities:</h4>
              <ul className="space-y-2.5">
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                  <span><strong className="text-[#18181B] dark:text-[#FAFAFA]">Format &amp; Beautify:</strong> Automatically convert unreadable or minified payloads into clean structures with adjustable spacing or minification.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                  <span><strong className="text-[#18181B] dark:text-[#FAFAFA]">One-Click Auto-Repair:</strong> Heal syntax invalidities (missing quotes, double quotes, trailing commas) with our sophisticated parser logic.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                  <span><strong className="text-[#18181B] dark:text-[#FAFAFA]">Multi-Format Translation:</strong> Convert and export datasets seamlessly into standard YAML, XML, or flatten them to CSV spreadsheets.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                  <span><strong className="text-[#18181B] dark:text-[#FAFAFA]">Interactive Tree and Diffing:</strong> Spot payload diffs instantly and drill down deep structures with collapsible hierarchical trees.</span>
                </li>
              </ul>
              <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border border-[#E4DFD5] dark:border-[#323238] flex items-center gap-3">
                <Award className="w-5 h-5 text-[#C81E3D] dark:text-[#FB7185] shrink-0" />
                <span className="text-xs text-[#18181B] dark:text-[#FAFAFA]">
                  Fully client-side, lightweight, secure, and blazing fast using modern Web Worker technology.
                </span>
              </div>
            </div>
          )}

          {/* PRIVACY POLICY TAB */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h4 className="font-display font-bold text-[#18181B] dark:text-[#FAFAFA] text-base">Key Privacy Commitments:</h4>
              <ul className="list-disc pl-5 space-y-2 text-sm">
                <li><strong className="text-[#18181B] dark:text-[#FAFAFA]">No Server-side Storage:</strong> We do not host databases, track metrics, or upload payload records to our servers.</li>
                <li><strong className="text-[#18181B] dark:text-[#FAFAFA]">Safe Link Sharing:</strong> When sharing permanent links, JSONexa encodes your JSON within the URL hash (#) character, meaning it is processed locally in the viewer's browser and never hits a backend database.</li>
                <li><strong className="text-[#18181B] dark:text-[#FAFAFA]">Zero Cookies / Trackers:</strong> We do not run marketing analytics, pixel trackers, or third-party behavioral cookies.</li>
              </ul>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] mt-4">
                You can audit this safety guarantee anytime: disconnect your computer from the Internet and notice every formatting, minification, tree exploration, and conversion feature continues working seamlessly offline.
              </p>
            </div>
          )}

          {/* TERMS & CONDITIONS TAB */}
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <p>
                By using JSONexa, you agree to these very simple and builder-friendly terms of use:
              </p>
              <h4 className="font-display font-bold text-[#18181B] dark:text-[#FAFAFA] text-base">Usage Terms:</h4>
              <ul className="list-disc pl-5 space-y-2 text-sm">
                <li><strong className="text-[#18181B] dark:text-[#FAFAFA]">Free of Charge:</strong> JSONexa is 100% free to use for personal, academic, educational, and production-scale professional purposes.</li>
                <li><strong className="text-[#18181B] dark:text-[#FAFAFA]">As-Is Provisioning:</strong> The web app is delivered "as is" without representations or warranty guarantees. The developer shall not be liable for payload mistakes or unintended workflow disruptions.</li>
                <li><strong className="text-[#18181B] dark:text-[#FAFAFA]">Responsible Exploitation:</strong> You must not attempt to abuse shareable hashes or utilize this toolkit in ways that cause security hazards or disrupt web infrastructure.</li>
              </ul>
              <p>
                JSONexa is built in compliance with open-source MIT software licenses, allowing developers globally to study, refactor, and leverage these workflows with confidence.
              </p>
            </div>
          )}

          {/* CONTACT US TAB */}
          {activeTab === 'contact' && (
            <div className="space-y-4">
              {isSubmitted ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-[#065F46] flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                    <div className="space-y-1 min-w-0">
                      <h4 className="font-display font-bold text-sm text-[#15803D] dark:text-[#34D399]">
                        Thank you, {formData.name.trim()}!
                      </h4>
                      <p className="text-xs text-[#166534] dark:text-[#A7F3D0]">
                        Your inquiry is ready. Send it directly via your email client or copy the message details below.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border border-[#E4DFD5] dark:border-[#323238] p-4 space-y-2 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block">Name</span>
                        <span className="text-[#18181B] dark:text-[#FAFAFA] font-medium">{formData.name.trim()}</span>
                      </div>
                      <div>
                        <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block">Email</span>
                        <span className="text-[#18181B] dark:text-[#FAFAFA] font-medium break-all">{formData.email.trim()}</span>
                      </div>
                      <div>
                        <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block">Mobile No</span>
                        <span className="text-[#18181B] dark:text-[#FAFAFA] font-mono font-medium">{formData.mobile.trim()}</span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[#E4DFD5] dark:border-[#323238]">
                      <span className="text-[#71717A] dark:text-[#A1A1AA] font-semibold block mb-1">Message</span>
                      <p className="text-[#18181B] dark:text-[#FAFAFA] whitespace-pre-wrap break-words">{formData.message.trim()}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white text-xs font-semibold transition-colors shadow-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopySubmission}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] border border-[#DDD6CA] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Send Another
                    </button>
                  </div>
                </div>
              ) : (
                <form id="contact-us-form" onSubmit={handleContactSubmit} noValidate className="space-y-3.5">
                  <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    Have questions, found a bug, or want to suggest a feature? Fill out the form below and we will get back to you.
                  </p>

                  {/* Name */}
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1">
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
                        className={`w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors ${
                          formErrors.name ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                        }`}
                      />
                    </div>
                    {formErrors.name && (
                      <p className="mt-1 text-[11px] font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.name}</p>
                    )}
                  </div>

                  {/* Email & Mobile No */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1">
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
                          className={`w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors ${
                            formErrors.email ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                          }`}
                        />
                      </div>
                      {formErrors.email && (
                        <p className="mt-1 text-[11px] font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-mobile" className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1">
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
                          className={`w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors ${
                            formErrors.mobile ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                          }`}
                        />
                      </div>
                      {formErrors.mobile && (
                        <p className="mt-1 text-[11px] font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.mobile}</p>
                      )}
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-[#18181B] dark:text-[#FAFAFA] mb-1">
                      Message <span className="text-[#C81E3D] dark:text-[#FB7185]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, message: e.target.value }));
                        if (formErrors.message) setFormErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder="Write your message, feedback, or issue details..."
                      className={`w-full px-3 py-2 rounded-xl bg-[#FAF8F5] dark:bg-[#222226] border text-sm text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#C81E3D] transition-colors resize-none ${
                        formErrors.message ? 'border-[#C81E3D] dark:border-[#FB7185]' : 'border-[#DDD6CA] dark:border-[#3F3F46]'
                      }`}
                    />
                    {formErrors.message && (
                      <p className="mt-1 text-[11px] font-medium text-[#C81E3D] dark:text-[#FB7185]">{formErrors.message}</p>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[#E4DFD5] dark:border-[#323238] bg-[#FAF8F5] dark:bg-[#222226]">
          {activeTab === 'contact' && !isSubmitted ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[#DDD6CA] dark:border-[#3F3F46] bg-[#FFFFFF] dark:bg-[#27272A] hover:bg-[#F3EFE8] dark:hover:bg-[#323238] text-[#18181B] dark:text-[#FAFAFA] text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="contact-us-form"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Message</span>
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#C81E3D] hover:bg-[#A81631] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
