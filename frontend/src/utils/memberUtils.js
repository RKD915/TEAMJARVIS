export const API_BASE_URL = 'http://localhost:5000';

const encodeSvg = (svg) => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

export const buildAvatarFallback = (name = 'Member') => {
  const initial = (name.trim().charAt(0) || 'M').toUpperCase();

  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0d1b2e" />
          <stop offset="100%" stop-color="#07101d" />
        </linearGradient>
        <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#26dfff" />
          <stop offset="100%" stop-color="#7f5cff" />
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="120" fill="url(#bg)" />
      <circle cx="120" cy="120" r="104" fill="none" stroke="url(#ring)" stroke-width="10" />
      <text
        x="50%"
        y="55%"
        text-anchor="middle"
        font-family="Inter, Arial, sans-serif"
        font-size="104"
        font-weight="800"
        fill="#26dfff"
      >${initial}</text>
    </svg>
  `);
};

export const getMemberImageSrc = (member) => {
  if (member?.image) {
    return `${API_BASE_URL}/uploads/${member.image}`;
  }

  return buildAvatarFallback(member?.name);
};

export const formatMemberId = (memberId = '') => {
  if (!memberId) {
    return 'N/A';
  }

  return `#${memberId.slice(-6).toUpperCase()}`;
};

export const formatYearLabel = (year = '') => {
  if (!year) {
    return '';
  }

  return /year/i.test(year) ? year : `${year} Year`;
};

export const getMemberMetaLine = (member) => {
  return [member?.rollNumber, member?.department, formatYearLabel(member?.year)]
    .filter(Boolean)
    .join(' | ');
};
