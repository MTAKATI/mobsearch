import { AuthCard } from "@/components/auth/auth-card"
import { SignInForm } from "@/components/auth/sign-in-form"

export default function SignInPage() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-5 py-16">
      <AuthCard title="Welcome back" description="Sign in to continue to your SEO workspace.">
        <SignInForm />
      </AuthCard>
    </main>
  )
}
