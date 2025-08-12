import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../../assets/upload-to-the-cloud-interface-symbol.png';

function Navbar() {
  return (
    <div className="flex items-center justify-between bg-[#F8F8F8] p-7 w-full box-border border-b-2 border-[#D9D9D9]">
      {/* left side */}
      <div className="flex items-center gap-6 ml-10">
        <img src={Logo} alt="Logo" className="w-9 scale-150 h-9" />
        <p className="text-base font-bold text-black m-0">SpeechFlow</p>
      </div>

      
    </div>
  );
}

export default Navbar;
