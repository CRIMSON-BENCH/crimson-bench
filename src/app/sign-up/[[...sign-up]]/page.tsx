import type { Metadata } from 'next'
import { SignUp } from '@clerk/nextjs'
import { LegalConsent } from '@crimson-bench/core/legal'
import { CLERK_ENABLED } from '@/lib/app'

export const metadata: Metadata = {
  title: 'Create Your Account',
  description: 'Create a Crimson Bench account — one login across the whole ecosystem.',
  alternates: { canonical: '/sign-up' },
  robots: { index: false, follow: true },
}

export default function SignUpPage() {
  return (
    <div className="max-w-md mx-auto px-6 py-20 flex flex-col items-center">
      {CLERK_ENABLED ? (
        <>
          <SignUp
            signInUrl="/sign-in"
            appearance={{ variables: { colorPrimary: '#B01C24' } }}
          />
          <div className="mt-6 w-full">
            <LegalConsent
              appName="The Crimson Bench"
              termsHref="/legal/terms"
              privacyHref="/legal/privacy"
            />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">
              By creating an account you agree to these terms. Your acceptance is recorded with
              the current terms version and a timestamp.
            </p>
          </div>
        </>
      ) : (
        <div className="text-center">
          <h1 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">Accounts are coming online</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Single sign-on across the Crimson Bench ecosystem is being provisioned. Check back shortly.
          </p>
        </div>
      )}
    </div>
  )
}
