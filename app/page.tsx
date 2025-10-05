import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-6 py-16 text-center">
      <h1 className="text-3xl font-bold">QuickCook Coach</h1>
      <p className="mt-3 text-gray-600">We’ll keep it simple and tasty.</p>
      <Link
        href="/chat"
        className="mt-8 rounded-md bg-black px-5 py-3 text-white hover:bg-gray-800"
      >
        Get Started
      </Link>
    </main>
  )
}


