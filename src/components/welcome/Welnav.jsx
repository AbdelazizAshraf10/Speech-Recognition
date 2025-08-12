import logo from "../../assets/upload-to-the-cloud-interface-symbol.png";
import { Link } from "react-router-dom";

function Welnav() {
  return (
    <div className=" flex items-center justify-between  sm:px-10 md:px-20 border-b border-gray-200">
      {/* Logo Section */}
      <div className="flex items-center">
        <img
          src={logo}
          className="w-[100px] sm:w-[120px] md:w-[100px] object-cover"
          alt="Wazafny Logo"
        />
      </div>

      {/* Buttons Section */}
      <div className="flex items-center gap-4 sm:gap-6 md:gap-8">
        <Link to="/app/Login">
          <button className="bg-[#242645] text-white px-6 sm:px-8 md:px-10 py-2 rounded-lg text-base sm:text-lg md:text-xl font-bold transition duration-300 hover:bg-[#EFF0F2] hover:text-[#242645]">
            Login
          </button>
        </Link>

        <Link to="/app/Register">
          <button className="border-2 sm:border-3 border-[#242645] text-[#242645] px-4 sm:px-6 py-1 sm:py-1.5 text-base sm:text-lg md:text-xl font-bold rounded-lg transition duration-300  hover:border-[#242645] hover:text-white hover:bg-[#242645] ">
            Signup
          </button>
        </Link>
      </div>
    </div>
  );
}

export default Welnav;