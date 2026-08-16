export const siteConfig = {
  name: "SALVÉRA",
  legalName: "Salvéra Design London",
  tagline: "Elegance in Every Stitch",
  statement: "Designed to be seen. Created to be remembered.",
  coreLine: "Unique fashion designs created to make you look classic and stand out.",
  designerQuote:
    "I design and style with intention. The right fabric, the right detail, and the right styling can completely change how a person feels and is seen. My goal is always elegance with confidence.",
  companyLegalName: "SALVERA LTD",
  companyNumber: "16891544",
  companyDirector: "Saleha Alamyar Sultani",
  // Correspondence address on file at Companies House for the director — confirm this
  // is the intended trading/contact address before it goes live on Contact/legal pages.
  contactAddress: "111a Burnt Oak Broadway, Edgware, England, HA8 5EN",
  phone: "+44 7984 333392",
  email: "info@salveradesign.com",
  stylingEmail: "concierge@salvera.com",
} as const;

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Collection", href: "/collection" },
  { label: "Styling", href: "/styling" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerLinks = {
  shop: [
    { label: "The Collection", href: "/collection" },
    { label: "Styling", href: "/styling" },
  ],
  policies: [
    { label: "Returns & Exchanges", href: "/returns" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookie-policy" },
  ],
} as const;

export const pillars = [
  {
    title: "Signature Designs",
    subtitle: "Timeless Craftsmanship",
  },
  {
    title: "Personal Styling",
    subtitle: "Looks Curated for You",
  },
  {
    title: "Luxury Experience",
    subtitle: "Distinction in Every Detail",
  },
] as const;

export const designApproach = {
  heading: "Design Approach",
  body: "Saleha specializes in selecting distinctive embroidered fabrics and transforming them into elegant, wearable garments. Her strength is in fabric choice, design balance, garment shape, and finishing detail. Each piece is created to look refined, photograph beautifully, and feel confident when worn.",
};

export const brandStory = [
  "Salvéra is a house of modern craftsmanship, where elegance is defined through detail, structure, and quiet confidence.",
  "Each piece is created with intention — designed to carry presence without excess, and to feel as refined as it appears. Rooted in a deep appreciation for design and tailoring developed over many years, Salvéra is a natural evolution of experience, shaped into a distinct and timeless identity.",
  "What began as a more private and selective practice has grown into a brand that remains personal at its core, offering pieces that feel considered, elevated, and effortlessly wearable.",
  "At the heart of Salvéra lies a commitment to precision. Carefully chosen fabrics, intricate detailing, and refined construction come together to create garments that embody both strength and elegance.",
  "Designed for both men and women, Salvéra moves fluidly between occasions — from understated sophistication to statement moments, always maintaining a sense of balance and individuality.",
  "This is not simply fashion. It is confidence, presence, and identity, shaped through design.",
] as const;

export const founderBio = {
  paragraphs: [
    "Sal is the founder and creative force behind Salvéra — a London-based fashion label defined by elegance, detail, and timeless design.",
    "Her journey began at the age of fourteen, during a time when women were not allowed to work outside the home. While her older sister received private tailoring lessons, Sal observed closely, helped with small garment tasks, and practiced with determination. What started as curiosity quickly became skill — and then passion.",
    "Through dedication and natural talent, she learned to create full garments from start to finish. She began designing for herself, then for clients, and later taught tailoring to women, helping them gain both skill and confidence.",
    "Today, Salvéra reflects that journey — a blend of resilience, craftsmanship, and refined design. Each piece is created through carefully selected, richly detailed textiles and transformed into elegant, modern designs with a strong focus on balance, structure, and finishing.",
    "Alongside her work as a designer, Sal is also a fashion stylist, creating distinctive and confident looks for both women and men across cultures and occasions.",
  ],
  quote: "When you wear Salvéra, your presence speaks before you do.",
  closing:
    "Salvéra is not just about clothing — it is about how a person feels when they wear it: confident, elegant, and unforgettable.",
} as const;

export const stylingPhilosophy = {
  heading: "Styling Philosophy",
  body: "When you wear Salvéra Design London, your look speaks before you do. Styling is not only about clothing — it is about presence, harmony, and confidence. Each styling decision is made to highlight the client's personality while maintaining elegance and class.",
};

export const cookieBannerText =
  "We use cookies to enhance your browsing experience, understand website traffic, and improve our services. You can accept all cookies, reject non-essential cookies, or manage your preferences.";

export const cookiePolicyBody = {
  lastUpdated: "16 August 2026",
  intro:
    "At Salvéra, we use cookies thoughtfully to enhance your browsing experience while respecting your privacy.",
  sections: [
    {
      heading: "What Are Cookies",
      body: "Cookies are small text files that are stored on your device (computer, tablet, or mobile) when you visit our website. They are widely used to make websites work more efficiently, enhance the user experience, and provide analytical information to website owners.",
    },
    {
      heading: "How We Use Cookies",
      body: "We use cookies to support website functionality, remember your preferences, keep items in your bag, understand how visitors interact with our platform, and where applicable, support marketing and analytics activities.",
    },
  ],
  cookieTypes: [
    {
      heading: "Essential Cookies",
      body: "These cookies are strictly necessary for the core functionality of our website. They enable basic features like page navigation, secure access, and transactional processes such as checkout. Our website cannot function properly without these cookies.",
    },
    {
      heading: "Analytics Cookies",
      body: "Also known as performance cookies, these help us understand how visitors use our website and move around our platform. This helps us improve the way our site works.",
    },
    {
      heading: "Marketing Cookies",
      body: "Used to deliver relevant content and measure campaign performance where applicable.",
    },
  ],
  choicesBody:
    "You have full control over your cookie preferences. Upon your first visit to Salvéra, you are presented with a banner allowing you to accept or decline non-essential cookies. You can review and update these choices at any time.",
  updatesBody:
    "We may update this Cookie Policy from time to time to reflect changes to our practices, technology, or legal requirements. We encourage you to review this page periodically to stay informed about how we use cookies and related technologies.",
};

export const returnsPolicy = {
  intro:
    "At Salvéra, each piece is created with great care and attention to detail. Our commitment to craftsmanship and quality ensures that every garment you receive meets the highest standards. To maintain the exclusivity of each design, we follow a carefully considered exchanges policy.",
  sections: [
    {
      heading: "Exchanges",
      body: "We understand that finding the perfect fit is essential, and are pleased to offer exchanges for a different size of the same item, subject to the following conditions: exchanges are subject to inventory availability, and due to the limited nature of our collections we cannot guarantee your desired size will be in stock; exchange requests must be initiated within 7 days of receiving your order; only one exchange is permitted per original order.",
    },
    {
      heading: "Returns",
      body: "We do not issue refunds. All sales are final unless an item arrives damaged, defective, or significantly different from its description. If you experience an issue with your delivery, please contact us within 48 hours with photographs and your order information.",
    },
    {
      heading: "Eligibility for Exchange",
      body: "To be eligible for a size exchange, the returned item must be unworn and unused, showing no signs of wear, alteration, or washing, and free of any fragrance, makeup, or deodorant marks. All original tags, packaging, and authenticity details must remain fully intact and attached. The item must be shipped back to us within 7 days of the delivery date.",
    },
    {
      heading: "Customized & Made-to-Measure Pieces",
      body: "All customized, personalised, and made-to-measure pieces are final sale. Because these garments are crafted to your unique specifications, they cannot be exchanged or returned under any circumstances.",
    },
    {
      heading: "We're Here to Help You Choose Perfectly",
      body: "To ensure a flawless experience and minimise the need for exchanges, we encourage you to consult with us before purchasing. Our styling team is on hand to provide sizing guidance, styling advice, and detailed product information on fabrics, textures, and tailoring nuances that may not be fully captured in photography.",
    },
  ],
} as const;
