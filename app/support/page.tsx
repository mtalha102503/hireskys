"use client";
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Navbar from '@/components/Navbar';
import { 
  Search, Mail, MessageCircle, FileText, Send, 
  ChevronDown, ChevronUp, MapPin, Phone, HelpCircle, CheckCircle, Loader2 
} from 'lucide-react';

// --- FAQ DATA ---
const FAQS = [
  {
    question: "How do I get the Verified Green Badge? 🛡️",
    answer: "To get verified, go to your profile and take a Skill Assessment. If you score 9/10 or higher, you automatically earn the Verified Expert badge and get priority in job alerts."
  },
  {
    question: "Is HireSkys free for freelancers?",
    answer: "Yes! Creating a profile, taking tests, and receiving job alerts via Email/WhatsApp is 100% free. We might introduce premium features later, but the core will always be free."
  },
  {
    question: "How do I get paid?",
    answer: "HireSkys connects you directly with clients. You negotiate your own rates and payment methods (Upwork, Wise, Bank Transfer). We do not take a commission from your earnings."
  },
  {
    question: "Why am I not receiving WhatsApp alerts?",
    answer: "Make sure you have added your phone number with the correct Country Code in your profile settings. Also, verify that our number is not blocked in your WhatsApp."
  },
  {
    question: "Can I post a job here?",
    answer: "Yes you can post a job then our team will manually check it if it approved then it will show instantly on platform"
  }
];

export default function SupportPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0); // Default first open

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Save to Supabase
    const { error } = await supabase
        .from('support_tickets')
        .insert([formData]);

    setLoading(false);

    if (error) {
        alert("Error sending message. Please try again.");
    } else {
        setSent(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        // Auto hide success message after 5 seconds
        setTimeout(() => setSent(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      <Navbar />

      {/* --- HERO HEADER --- */}
      <div className="bg-white text-black pt-32 pb-20 px-4 text-center relative overflow-hidden">
          
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#eef4fb] border border-[#999999] text-[#0000cc] text-sm font-bold tracking-wide uppercase">
                  24/7 Support Center
              </span>
              <h1 className="hs-h1">How can we help you?</h1>
              <p className="text-lg text-[#777777]">Search our knowledge base or get in touch with our expert support team.</p>
              
              {/* Search Bar (Visual Only) */}
              <div className="relative max-w-lg mx-auto mt-8">
                  <input 
                    type="text" 
                    placeholder="Search for answers (e.g. 'Payment', 'Verification')..." 
                    className="border border-[#999999] rounded bg-white text-black py-2 px-3 pl-12 w-full pr-4 placeholder-slate-400"
                  />
                  <Search className="absolute left-4 top-4 text-[#777777]" size={24} />
              </div>
          </div>
      </div>

      <div className="-mt-10 pb-24 hs-wrap relative z-20">
          
          {/* --- CONTACT CHANNELS GRID --- */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              {/* Email Card */}
              <div className="bg-white p-8 rounded border border-[#dddddd] text-center group">
                  <div className="w-16 h-16 mx-auto bg-[#eef4fb] text-[#0000cc] rounded-full flex items-center justify-center mb-4">
                      <Mail size={32} />
                  </div>
                  <h3 className="font-bold text-black mb-2">Email Support</h3>
                  <p className="text-[#555555] text-sm mb-6">Best for detailed inquiries and account issues.</p>
                  <a href="mailto:contact@hireskys.com" className="text-[#0000cc] font-bold hover:underline">contact@hireskys.com</a>
              </div>

              {/* WhatsApp Card */}
              <div className="bg-white p-8 rounded border border-[#dddddd] text-center group">
                  <div className="w-16 h-16 mx-auto bg-[#eef4fb] text-[#008000] rounded-full flex items-center justify-center mb-4">
                      <MessageCircle size={32} />
                  </div>
                  <h3 className="font-bold text-black mb-2">Live Chat</h3>
                  <p className="text-[#555555] text-sm mb-6">Chat with us on WhatsApp for quick help.</p>
                  <a href="https://wa.me/923001234567" target="_blank" className="text-[#008000] font-bold hover:underline">+92 302 1668060</a>
              </div>

              {/* FAQ Card */}
              <div className="bg-white p-8 rounded border border-[#dddddd] text-center group">
                  <div className="w-16 h-16 mx-auto bg-[#eef4fb] text-[#0000cc] rounded-full flex items-center justify-center mb-4">
                      <FileText size={32} />
                  </div>
                  <h3 className="font-bold text-black mb-2">Knowledge Base</h3>
                  <p className="text-[#555555] text-sm mb-6">Read our guides on how to get hired faster.</p>
                  <a href="#faq" className="text-[#0000cc] font-bold hover:underline">Browse FAQs</a>
              </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              
              {/* --- LEFT: CONTACT FORM --- */}
              <div className="lg:col-span-7">
                  <div className="bg-white p-8 rounded border border-[#dddddd]">
                      <h2 className="text-xl font-bold text-black mb-6">
                          <Send className="text-[#0000cc]" size={24}/> Send us a message
                      </h2>
                      
                      {sent ? (
                          <div className="bg-[#eef4fb] border border-green-200 rounded p-8 text-center">
                              <div className="w-16 h-16 bg-[#eef4fb] text-[#008000] rounded-full flex items-center justify-center mx-auto mb-4">
                                  <CheckCircle size={32} />
                              </div>
                              <h3 className="font-bold text-black mb-2">Message Sent!</h3>
                              <p className="text-[#555555]">We have received your ticket. Our team will get back to you within 24 hours.</p>
                              <button onClick={() => setSent(false)} className="mt-6 text-sm font-bold text-[#008000] hover:underline">Send another message</button>
                          </div>
                      ) : (
                          <form onSubmit={handleSubmit} className="space-y-5">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                  <div>
                                      <label className="block text-sm font-bold mb-2 text-[#333333]">Your Name</label>
                                      <input 
                                        type="text" 
                                        required 
                                        placeholder="John Doe" 
                                        className="hs-input w-full"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-sm font-bold mb-2 text-[#333333]">Email Address</label>
                                      <input 
                                        type="email" 
                                        required 
                                        placeholder="name@example.com" 
                                        className="hs-input w-full"
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                      />
                                  </div>
                              </div>
                              
                              <div>
                                  <label className="block text-sm font-bold mb-2 text-[#333333]">Subject</label>
                                  <select 
                                    className="hs-input w-full"
                                    value={formData.subject}
                                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                                    required
                                  >
                                      <option value="" disabled>Select a topic</option>
                                      <option value="Account Issue">Account Issue</option>
                                      <option value="Verification">Verification & Badges</option>
                                      <option value="Job Alerts">Job Alerts Issue</option>
                                      <option value="Partnership">Partnership / Hiring</option>
                                      <option value="Other">Other</option>
                                  </select>
                              </div>

                              <div>
                                  <label className="block text-sm font-bold mb-2 text-[#333333]">Message</label>
                                  <textarea 
                                    rows={5} 
                                    required 
                                    placeholder="Tell us more about your issue..." 
                                    className="border border-[#999999] rounded px-3 py-2 w-full bg-white text-black resize-none"
                                    value={formData.message}
                                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                                  />
                              </div>

                              <button disabled={loading} className="hs-btn-green w-full flex items-center justify-center gap-2">
                                  {loading ? <Loader2 className="animate-spin" /> : <>Send Message <Send size={18}/></>}
                              </button>
                          </form>
                      )}
                  </div>
              </div>

              {/* --- RIGHT: FAQ ACCORDION --- */}
              <div className="lg:col-span-5" id="faq">
                  <h2 className="text-xl font-bold text-black mb-6">
                      <HelpCircle className="text-[#0000cc]" size={24}/> Frequently Asked
                  </h2>
                  <div className="space-y-4">
                      {FAQS.map((faq, index) => (
                          <div 
                            key={index} 
                            className={`rounded border overflow-hidden${
                                openFaq === index 
                                ? 'bg-white border-[#999999]' 
                                : 'bg-white border-[#dddddd] hover:border-slate-300'
                            }`}
                          >
                              <button 
                                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                                className="w-full flex justify-between items-center p-5 text-left font-bold text-black"
                              >
                                  {faq.question}
                                  {openFaq === index ? <ChevronUp size={20} className="text-[#0000cc]"/> : <ChevronDown size={20} className="text-[#777777]"/>}
                              </button>
                              
                              <div 
                                className={`px-5 text-[#555555] text-sm leading-relaxed overflow-hidden${
                                    openFaq === index ? 'max-h-40 pb-5 opacity-100' : 'max-h-0 opacity-0'
                                }`}
                              >
                                  {faq.answer}
                              </div>
                          </div>
                      ))}
                  </div>

                  {/* Office Info (Optional Trust Builder) */}
                  <div className="mt-8 p-6 bg-white rounded border border-[#dddddd] flex items-start gap-4">
                      <div className="bg-white p-3 rounded-full shrink-0">
                          <MapPin className="text-red-500" size={24} />
                      </div>
                      <div>
                          <h4 className="font-bold text-black">Our Headquarters</h4>
                          <p className="text-sm text-[#555555] mt-1">
                              HireSkys Inc.<br/>
                              10 Saman Zar Colony<br/>
                              Gojra, Punjab, Pakistan
                          </p>
                      </div>
                  </div>
              </div>

          </div>
      </div>
    </div>
  );

}


