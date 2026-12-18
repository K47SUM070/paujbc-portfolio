import React from 'react';
export default function BrandSignature({ tone = 'green' }) {
 return <div className={`brand-signature brand-signature--${tone}`}><div className="brand-signature-credit"><strong>Desarrollado por <span>k47sum070</span></strong><small lang="en">Developed by k47sum070</small></div><div className="brand-signature-motto"><strong>Cooperación antes que competición.</strong><small lang="en">Cooperation over competition.</small></div></div>;
}
