const base = {viewBox: '0 0 24 24', width: '1.25em', height: '1.25em', 'aria-hidden': true} as const;

export const IconeInstagram = () => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.4">
    <rect x="3" y="3" width="18" height="18" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" stroke="none" />
  </svg>
);

export const IconeMensagem = () => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
    <path d="M4 20.5l1.3-4.2A8.6 8.6 0 1 1 8.4 19.3Z" />
    <path d="M8.5 10.5h7M8.5 14h4.5" strokeLinecap="round" />
  </svg>
);

export const IconeTelefone = () => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
    <path d="M5 3.5h4l1.7 4.6-2.3 1.7a12 12 0 0 0 5.8 5.8l1.7-2.3 4.6 1.7v4a1.8 1.8 0 0 1-2 1.8A16.6 16.6 0 0 1 3.2 5.5 1.8 1.8 0 0 1 5 3.5Z" />
  </svg>
);

export const IconeGirar = () => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.5 12c0 2.200-3.800 4-8.500 4s-8.500-1.800-8.500-4S7.300 8 12 8c2 0 3.900.3 5.400.9" />
    <path d="M14.500 5.500l3.200 3.300-3.600 2.900" />
  </svg>
);

export const IconeAparelho = () => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    <path d="M9 4.500c4-1.500 8 3 8 9 0 4-1.500 6.500-4 6.500s-4-2-4.500-5S6.500 5.500 9 4.500Z" />
    <path d="M11.500 8.500l1.500 4M8.500 4.700C5.500 5 4 8 4.500 12" />
  </svg>
);

export const IconeEscolher = () => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6.500l1.700 1.700L8.800 5M4 16.500l1.700 1.700 3.100-3.200M12.500 7H20M12.500 17H20" />
  </svg>
);

export const IconeOuvido = () => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6.500 9.500a5.700 5.700 0 0 1 11.400 0c0 4-3.900 4.700-3.900 8a3 3 0 0 1-5.700 1.200" />
    <path d="M9.700 10a2.500 2.500 0 0 1 5 0c0 1.700-2 2-2 3.700" />
  </svg>
);
