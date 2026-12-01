// Queues for Vercel Web Analytics and Speed Insights, so calls made before
// their scripts load aren't lost. Kept in a file so the CSP can forbid inline scripts.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
