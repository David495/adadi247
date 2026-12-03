"use client";

import AdadiLogo from "../../../public/adadi-logo.jpeg";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, Search, ShoppingCart, Store, X } from "lucide-react";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="bg-[#8B1E3F] px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
        Discover great local deals. Shop businesses around you on ADADI.
      </div>
      <div className="border-b border-gray-100">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" onClick={closeMenu} className="flex shrink-0 items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white">
              <Image src={AdadiLogo} alt="ADADI logo" priority className="h-full w-full object-contain" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-gray-900">ADADI</span>
          </Link>
          <form action="/businesses" method="GET" className="hidden min-w-0 flex-1 md:block">
            <div className="flex h-11 overflow-hidden rounded-lg border border-gray-300 bg-gray-50 focus-within:border-[#8B1E3F] focus-within:ring-2 focus-within:ring-[#8B1E3F]/15">
              <input name="search" type="search" placeholder="Search products, shops and services..." className="min-w-0 flex-1 bg-transparent px-4 text-sm text-gray-900 outline-none placeholder:text-gray-400" />
              <button type="submit" aria-label="Search" className="flex w-14 shrink-0 items-center justify-center bg-[#8B1E3F] text-white transition hover:bg-[#64152E]"><Search className="h-5 w-5" /></button>
            </div>
          </form>
          <nav className="ml-auto hidden items-center gap-6 lg:flex">
            <Link href="/businesses" className="text-sm font-semibold text-gray-700 transition hover:text-[#64152E]">Explore</Link>
            <Link href="/about" className="text-sm font-semibold text-gray-700 transition hover:text-[#64152E]">About</Link>
            <Link href="/faqs" className="text-sm font-semibold text-gray-700 transition hover:text-[#64152E]">Help</Link>
            <Link href="/contact" className="text-sm font-semibold text-gray-700 transition hover:text-[#64152E]">Contact</Link>
          </nav>
          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/cart" aria-label="Shopping cart" className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition hover:bg-orange-50 hover:text-[#64152E]"><ShoppingCart className="h-5 w-5" /></Link>
            <Link href="/business-login" className="hidden rounded-lg border border-[#8B1E3F] px-3 py-2 text-sm font-semibold text-[#64152E] transition hover:bg-orange-50 xl:inline-flex"><Store className="mr-2 h-4 w-4" /> Sell on ADADI</Link>
            <Link href="/login" className="rounded-lg bg-[#8B1E3F] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#64152E]">Sign In</Link>
            <Link href="/customer/signup" className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#8B1E3F] hover:text-[#64152E]">Sign Up</Link>
          </div>
          <button type="button" aria-label={isMenuOpen ? "Close menu" : "Open menu"} aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen(!isMenuOpen)} className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg text-gray-800 transition hover:bg-gray-100 sm:ml-0 lg:hidden">
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      <div className="border-b border-gray-100 bg-white px-4 py-2 md:hidden">
        <form action="/businesses" method="GET" className="flex h-10 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          <input name="search" type="search" placeholder="Search products and businesses..." className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none" />
          <button type="submit" aria-label="Search" className="flex w-12 items-center justify-center bg-[#8B1E3F] text-white"><Search className="h-4 w-4" /></button>
        </form>
      </div>
      {isMenuOpen && (
        <div className="border-t border-gray-100 bg-white shadow-lg lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            <Link href="/businesses" onClick={closeMenu} className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#64152E]">Explore Businesses</Link>
            <Link href="/about" onClick={closeMenu} className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#64152E]">About ADADI</Link>
            <Link href="/faqs" onClick={closeMenu} className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#64152E]">Help & FAQ</Link>
            <Link href="/contact" onClick={closeMenu} className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-[#64152E]">Contact</Link>
            <Link href="/cart" onClick={closeMenu} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-orange-50"><ShoppingCart className="h-5 w-5" /> Shopping Cart</Link>
            <div className="my-2 border-t border-gray-100" />
            <Link href="/business-login" onClick={closeMenu} className="rounded-lg border border-[#8B1E3F] px-4 py-3 text-center text-sm font-bold text-[#64152E]">Sell on ADADI</Link>
            <Link href="/login" onClick={closeMenu} className="mt-2 rounded-lg bg-[#8B1E3F] px-4 py-3 text-center text-sm font-bold text-white">Sign In</Link>
            <Link href="/customer/signup" onClick={closeMenu} className="rounded-lg px-4 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50">Create an account</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
