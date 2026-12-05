export interface SampleKycCardInput {
  fullName: string;
  email: string;
  role: "VOLUNTEER" | "VETERINARIAN" | "ADMIN";
  kycNumber: string;
  city?: string;
}

export interface SampleDegreeInput {
  fullName: string;
  licenseNumber: string;
  university?: string;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateRandomKycNumber(seed?: number): string {
  const rand = (min: number, max: number) => {
    const r = seed !== undefined ? Math.abs(Math.sin(seed++) * 10000) % 1 : Math.random();
    return Math.floor(min + r * (max - min + 1));
  };
  const p1 = rand(4100, 9899);
  const p2 = rand(1000, 9999);
  const p3 = rand(1000, 9999);
  return `OD-KYC-${p1}-${p2}-${p3}`;
}

export function generateRandomVetLicense(seed?: number): string {
  const r = seed !== undefined ? Math.floor((Math.abs(Math.sin(seed)) * 8999) + 1000) : Math.floor(1000 + Math.random() * 9000);
  return `OUAT-BVSC-2026-${r}`;
}

const SAMPLE_APPLICANTS = [
  {
    fullName: "Subrat Kumar Sahoo",
    email: "subrat.sahoo@bhubaneswarrescue.in",
    vetName: "Dr. Subrat Kumar Sahoo (B.V.Sc & A.H.)",
    vetEmail: "dr.subrat@ouatvet.org",
    adminName: "Subrat Sahoo (Regional Admin)",
    adminEmail: "subrat.admin@straycare.org",
  },
  {
    fullName: "Pragyan Paramita Jena",
    email: "pragyan.jena@cuttackcare.org",
    vetName: "Dr. Pragyan Paramita Jena (B.V.Sc)",
    vetEmail: "dr.pragyan@vetcareodisha.in",
    adminName: "Pragyan Jena (Cuttack Admin)",
    adminEmail: "pragyan.admin@straycare.org",
  },
  {
    fullName: "Soumya Ranjan Behera",
    email: "soumya.behera@odishastraycare.in",
    vetName: "Dr. Soumya Ranjan Behera (M.V.Sc)",
    vetEmail: "dr.soumya@ouatvet.org",
    adminName: "Soumya Behera (Dispatch Admin)",
    adminEmail: "soumya.admin@straycare.org",
  },
  {
    fullName: "Ipsita Priyadarshini",
    email: "ipsita.p@saheednagarwelfare.org",
    vetName: "Dr. Ipsita Priyadarshini (B.V.Sc & A.H.)",
    vetEmail: "dr.ipsita@vetcareodisha.in",
    adminName: "Ipsita Priyadarshini (BMC Admin)",
    adminEmail: "ipsita.admin@straycare.org",
  },
];

let sampleIdx = 0;
export function getNextSampleApplicant(role: "VOLUNTEER" | "VETERINARIAN" | "ADMIN") {
  const item = SAMPLE_APPLICANTS[sampleIdx % SAMPLE_APPLICANTS.length];
  sampleIdx += 1;
  const suffix = Math.floor(100 + Math.random() * 899);

  if (role === "VETERINARIAN") {
    const [local, domain] = item.vetEmail.split("@");
    return {
      fullName: item.vetName,
      email: `${local}${suffix}@${domain}`,
      kycNumber: generateRandomKycNumber(),
      licenseNumber: generateRandomVetLicense(),
    };
  }

  if (role === "ADMIN") {
    const [local, domain] = item.adminEmail.split("@");
    return {
      fullName: item.adminName,
      email: `${local}${suffix}@${domain}`,
      kycNumber: generateRandomKycNumber(),
      licenseNumber: "",
    };
  }

  const [local, domain] = item.email.split("@");
  return {
    fullName: item.fullName,
    email: `${local}${suffix}@${domain}`,
    kycNumber: generateRandomKycNumber(),
    licenseNumber: "",
  };
}

export function generateSampleKycSvgDataUrl(input: SampleKycCardInput): string {
  const safeName = escapeXml(input.fullName || "Applicant Name");
  const safeEmail = escapeXml(input.email || "applicant@odisharescue.in");
  const safeKyc = escapeXml(input.kycNumber || generateRandomKycNumber());
  const safeRole = escapeXml(input.role);
  const safeCity = escapeXml(input.city || "BHUBANESWAR & CUTTACK");
  const dateStr = new Date().toISOString().slice(0, 10);

  const accentColor =
    input.role === "ADMIN"
      ? "#9a3412"
      : input.role === "VETERINARIAN"
      ? "#065f46"
      : "#1e3a8a";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <rect width="640" height="400" rx="18" fill="#ffffff" stroke="#d6d3d1" stroke-width="4"/>
    <rect x="0" y="0" width="640" height="84" rx="16" fill="${accentColor}"/>
    <rect x="0" y="68" width="640" height="16" fill="${accentColor}"/>
    <text x="28" y="36" fill="#fde68a" font-family="monospace" font-size="13" font-weight="700" letter-spacing="1.5">ODISHA CIVIC ANIMAL WELFARE AUTHORITY · E-KYC ID CARD</text>
    <text x="28" y="62" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="700">VERIFIED GOVERNMENT KYC CREDENTIAL</text>

    <rect x="28" y="108" width="124" height="148" rx="10" fill="#f5f5f4" stroke="#a8a29e" stroke-width="2"/>
    <circle cx="90" cy="162" r="28" fill="#d6d3d1"/>
    <path d="M48 236 C48 204 132 204 132 236" fill="#d6d3d1"/>
    <text x="90" y="250" text-anchor="middle" fill="#57534e" font-family="monospace" font-size="10" font-weight="700">PHOTO KYC</text>

    <text x="176" y="124" fill="#78716c" font-family="sans-serif" font-size="12" font-weight="600">APPLICANT FULL NAME</text>
    <text x="176" y="148" fill="#0f172a" font-family="sans-serif" font-size="21" font-weight="700">${safeName}</text>

    <text x="176" y="182" fill="#78716c" font-family="sans-serif" font-size="12" font-weight="600">REGISTERED EMAIL &amp; ROLE</text>
    <text x="176" y="204" fill="#334155" font-family="monospace" font-size="14" font-weight="600">${safeEmail} · [${safeRole}]</text>

    <text x="176" y="236" fill="#78716c" font-family="sans-serif" font-size="12" font-weight="600">MUNICIPAL JURISDICTION</text>
    <text x="176" y="256" fill="#0f172a" font-family="sans-serif" font-size="15" font-weight="700">${safeCity}</text>

    <rect x="28" y="282" width="584" height="90" rx="10" fill="#fafaf9" stroke="#e7e5e4" stroke-width="2"/>
    <text x="48" y="310" fill="#78716c" font-family="sans-serif" font-size="12" font-weight="600">UNIQUE KYC / AADHAAR VERIFICATION NUMBER</text>
    <text x="48" y="344" fill="${accentColor}" font-family="monospace" font-size="26" font-weight="700" letter-spacing="2">${safeKyc}</text>
    <text x="450" y="315" fill="#15803d" font-family="monospace" font-size="13" font-weight="700">● DIGITAL KYC READY</text>
    <text x="450" y="340" fill="#57534e" font-family="monospace" font-size="12">ISSUED: ${dateStr}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generateSampleDegreeSvgDataUrl(input: SampleDegreeInput): string {
  const safeName = escapeXml(input.fullName || "Dr. Veterinary Surgeon");
  const safeLicense = escapeXml(input.licenseNumber || generateRandomVetLicense());
  const safeUni = escapeXml(
    input.university || "Odisha University of Agriculture & Technology (OUAT), Bhubaneswar"
  );
  const dateStr = new Date().toISOString().slice(0, 10);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <rect width="640" height="400" rx="16" fill="#fffbeb" stroke="#b45309" stroke-width="5"/>
    <rect x="16" y="16" width="608" height="368" rx="10" fill="none" stroke="#d97706" stroke-width="1.5" stroke-dasharray="6,4"/>
    <text x="320" y="64" text-anchor="middle" fill="#92400e" font-family="monospace" font-size="13" font-weight="700" letter-spacing="1.5">ODISHA VETERINARY COUNCIL &amp; OUAT ACADEMIC REGISTRY</text>
    <text x="320" y="102" text-anchor="middle" fill="#0f172a" font-family="sans-serif" font-size="24" font-weight="700">B.V.Sc &amp; A.H. DEGREE CERTIFICATE</text>
    <text x="320" y="138" text-anchor="middle" fill="#475569" font-family="sans-serif" font-size="14">This certifies that the veterinary practitioner named below is registered under</text>
    <text x="320" y="160" text-anchor="middle" fill="#0f172a" font-family="sans-serif" font-size="14" font-weight="600">${safeUni}</text>

    <rect x="70" y="182" width="500" height="84" rx="10" fill="#ffffff" stroke="#fcd34d" stroke-width="2"/>
    <text x="320" y="212" text-anchor="middle" fill="#78716c" font-family="sans-serif" font-size="11" font-weight="600">CERTIFIED VETERINARY SURGEON</text>
    <text x="320" y="244" text-anchor="middle" fill="#065f46" font-family="sans-serif" font-size="22" font-weight="700">${safeName}</text>

    <text x="80" y="314" fill="#78716c" font-family="sans-serif" font-size="12" font-weight="600">COUNCIL REGISTRATION NO.</text>
    <text x="80" y="340" fill="#0f172a" font-family="monospace" font-size="20" font-weight="700">${safeLicense}</text>

    <text x="410" y="314" fill="#78716c" font-family="sans-serif" font-size="12" font-weight="600">VERIFICATION STATUS</text>
    <text x="410" y="340" fill="#15803d" font-family="monospace" font-size="15" font-weight="700">VERIFIED · ${dateStr}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
