import type { Metadata } from 'next'
import { SignIn } from '@clerk/nextjs'
import { CLERK_ENABLED } from '@/lib/app'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to The Crimson Bench — one account across the whole ecosystem.',
  alternates: { canonical: '/sign-in' },
  robots: { index: false, follow: true },
}

export default function SignInPage() {
  return (
    <div className="max-w-md mx-auto px-6 py-20 flex flex-col items-center">
      {CLERK_ENABLED ? (
        <SignIn
          signUpUrl="/sign-up"
          appearance={{ variables: { colorPrimary: '#B01C24' } }}
        />
      ) : (
        <div className="text-center">
          <h1 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">Sign in is coming online</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Single sign-on across the Crimson Bench ecosystem is being provisioned. Check back shortly.
          </p>
        </div>
      )}
    </div>
  )
}
