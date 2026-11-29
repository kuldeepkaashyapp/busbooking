function Footer() {
  return (
    <footer
      id="contact"
      className="bg-slate-900 px-4 py-6 text-center text-sm text-gray-300 print:hidden"
    >
      <p>Contact: support@bussearch.example</p>
      <p className="mt-1">© {new Date().getFullYear()} BusSearch. All rights reserved.</p>
    </footer>
  );
}

export default Footer;
