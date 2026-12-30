import React, { useState } from 'react';
import { Eye, EyeOff, Phone } from './Icons';

function maskPhone(raw) {
  const str = String(raw || '').trim();
  const parts = str.split(/[\s-]+/);
  const digits = str.replace(/[^\d]/g, '');
  const last4 = digits.slice(-4);
  const cc = parts[0]?.startsWith('+') ? parts[0] : '+91';
  return `${cc} •••••• ${last4}`;
}

export default function MaskedPhone({ phone, className = '', tone = 'dark' }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const revealed = hovered || pinned;
  const masked = maskPhone(phone);

  const handleClick = (e) => {
    if (!revealed) {
      e.preventDefault();
      setPinned(true);
    }
  };

  return (
    <a
      href={revealed ? `tel:${phone}` : '#reveal-phone'}
      className={`masked-phone masked-phone--${tone} ${revealed ? 'is-revealed' : ''} ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onClick={handleClick}
      aria-label={revealed ? `Call ${phone}` : 'Hover or tap to reveal phone number'}
      title={revealed ? 'Click to call' : 'Hover or tap to reveal number'}
    >
      <Phone size={13} className="masked-phone__ico" />
      <span className="masked-phone__val">
        <span className="masked-phone__text masked-phone__text--mask" aria-hidden={revealed}>
          {masked}
        </span>
        <span className="masked-phone__text masked-phone__text--full" aria-hidden={!revealed}>
          {phone}
        </span>
      </span>
      <span className="masked-phone__eye" aria-hidden="true">
        {revealed ? <Eye size={12} /> : <EyeOff size={12} />}
      </span>
    </a>
  );
}
