/**
 * BROCODE Digital — Minimal Structured Content Data
 * Tight, scannable copy. Zero fluff. Concept projects clearly labelled.
 */
window.BROCODE_DATA = {
  services: {
    web: {
      id: "web",
      code: "01",
      title: "Web Development",
      inquiryValue: "Website Development",
      description: "Fast, responsive websites engineered around your brand and goals.",
      deliverables: [
        "Business & Corporate Websites",
        "Landing Pages & Portfolios",
        "E-commerce & Custom Web Apps",
      ],
      stack: ["React", "HTML / CSS", "JavaScript", "Spring Boot", "PostgreSQL"],
    },
    android: {
      id: "android",
      code: "02",
      title: "Android Applications",
      inquiryValue: "Android Application",
      description: "Intuitive native Android apps built for everyday customer engagement.",
      deliverables: [
        "Business & Customer Apps",
        "Booking & E-commerce Apps",
        "REST API Integration",
      ],
      stack: ["Android", "Kotlin", "Java", "REST APIs"],
    },
    software: {
      id: "software",
      code: "03",
      title: "Custom Software",
      inquiryValue: "Custom Software",
      description: "Focused internal tools that replace manual workflows and save time.",
      deliverables: [
        "CRM & Business Dashboards",
        "Inventory & Billing Systems",
        "Database & Workflow Automation",
      ],
      stack: ["Java", "Spring Boot", "Node.js", "PostgreSQL", "MySQL"],
    },
  },

  projects: {
    "real-estate": {
      id: "real-estate",
      badge: "Concept Project • BROCODE Demo",
      title: "Real Estate Website",
      category: "Web Development",
      inquiryValue: "Website Development",
      summary: "Property showcase and lead capture platform designed for real estate teams.",
      features: [
        "Searchable property listings",
        "Project galleries & inquiry forms",
        "Central admin dashboard concept",
      ],
      tags: ["React", "Spring Boot", "PostgreSQL"],
      disclaimer: "Concept demonstration project — not a completed client engagement.",
    },
    "restaurant-app": {
      id: "restaurant-app",
      badge: "Concept Project • BROCODE Demo",
      title: "Restaurant Android Application",
      category: "Android Applications",
      inquiryValue: "Android Application",
      summary: "Direct mobile ordering experience for restaurants and cloud kitchens.",
      features: [
        "Digital menu & cart",
        "Fast online checkout",
        "Order status tracking",
      ],
      tags: ["Android", "Kotlin", "REST APIs"],
      disclaimer: "Concept demonstration project — not a completed client engagement.",
    },
    "business-dashboard": {
      id: "business-dashboard",
      badge: "Concept Project • BROCODE Demo",
      title: "Business Management Dashboard",
      category: "Custom Software",
      inquiryValue: "Custom Software",
      summary: "Unified workspace concept for customers, stock, billing, and reports.",
      features: [
        "Customer & inventory tracking",
        "Billing & invoicing flow",
        "Clean summary reports",
      ],
      tags: ["React", "Spring Boot", "PostgreSQL"],
      disclaimer: "Concept demonstration project — not a completed client engagement.",
    },
  },

  legal: {
    privacy: {
      title: "Privacy Policy",
      updated: "2026",
      sections: [
        {
          heading: "Data Collected",
          body: "We collect only the inquiry details you submit: name, company, email, phone, service, budget, and brief.",
        },
        {
          heading: "Usage & Security",
          body: "Details are used solely to respond to your inquiry and stored securely in PostgreSQL via our Spring Boot API. We never sell your data.",
        },
      ],
    },
    terms: {
      title: "Terms of Service",
      updated: "2026",
      sections: [
        {
          heading: "Concept Projects",
          body: "Portfolio items labelled Concept Project are demonstration showcases, not client engagements.",
        },
        {
          heading: "Engagements",
          body: "Submitting an inquiry creates no obligation. Scope, pricing, and timelines are agreed separately in writing.",
        },
      ],
    },
  },
};
