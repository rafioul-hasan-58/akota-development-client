import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl font-bold text-sky-600">৪০৪</p>
      <h1 className="mt-5 text-2xl font-bold text-[#07286d]">পাতাটি পাওয়া যায়নি</h1>
      <p className="mt-3 text-slate-500">লিংকটি সঠিক কিনা যাচাই করুন অথবা হোমে ফিরে যান।</p>
      <Link href="/" className="mt-6 rounded-xl bg-sky-700 px-6 py-3 font-semibold text-white">হোমে ফিরুন</Link>
    </main>
  );
}
