import { Link } from 'react-router-dom';
import { siteConfig, getWhatsAppUrl } from '../config/siteConfig';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-bold text-stone-900">{siteConfig.brandName}</p>
          <p className="mt-1 text-xs text-stone-500">
            Online Tuition for Classes 1–10 · {siteConfig.contact.locationNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-stone-600">
          <Link to="/demo" className="hover:text-teal-700">
            Book Free Demo
          </Link>
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-teal-700"
          >
            WhatsApp
          </a>
          <Link to="/login" className="hover:text-teal-700">
            Login
          </Link>
        </div>
      </div>

      <div className="border-t border-stone-100 py-4 text-center text-xs text-stone-400">
        © {year} {siteConfig.brandName}. All rights reserved.
      </div>
    </footer>
  );
}
