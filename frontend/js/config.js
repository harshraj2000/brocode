/**
 * BROCODE Digital – Editable Site Configuration
 * --------------------------------------------------------------------------
 * Update these values with your real contact details and deployed API URL.
 * Do NOT place database credentials, passwords, or private API secrets here.
 */
window.BROCODE_CONFIG = {
  brandName: "BROCODE Digital",
  tagline: "Your Vision. Our Code.",
  // Spring Boot backend endpoint for inquiry submissions.
  // When running locally: "http://localhost:8080/api/inquiries"
  // In production: replace with your HTTPS API domain.
  apiEndpoint: "http://localhost:8080/api/inquiries",

  // Replace placeholders with verified business contact information
  contact: {
    email: "hello@brocodedigital.in",
    emailIsPlaceholder: true,
    phoneDisplay: "+91 00000 00000 (Placeholder)",
    phoneHref: "", // Set e.g. "tel:+919876543210" when ready
    whatsappNumber: "", // Digits only with country code e.g. "919876543210"
    whatsappPrefill: "Hi BROCODE Digital! I would like to discuss a project idea.",
    instagramUrl: "", // Set e.g. "https://instagram.com/brocodedigital"
    instagramHandle: "@brocodedigital (Placeholder)",
    linkedinUrl: "", // Set e.g. "https://linkedin.com/company/brocode-digital"
    linkedinHandle: "BROCODE Digital (Placeholder)",
    location: "Remote-First Digital Agency • India",
  },
};
