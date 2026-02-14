const Footer = () => {
  return (
    <footer className="w-full bg-gray-800 text-center py-6 text-sm text-gray-300">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-4 md:mb-0">
            <div className="bg-blue-500 text-white p-2 rounded-lg mr-3">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </div>
            <span className="font-semibold text-white">ProjectPulse</span>
          </div>
          <p>© {new Date().getFullYear()} ProjectPulse. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
