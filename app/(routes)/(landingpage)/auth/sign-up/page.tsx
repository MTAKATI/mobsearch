import { AuthCard } from "@/components/auth/auth-card"
import { SignUpForm } from "@/components/auth/sign-up-form"

export default function SignUpPage() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-5 py-16">
      <AuthCard title="Create your RankSEO account" description="Start researching keywords and AI brand visibility.">
        <SignUpForm />
      </AuthCard>
    </main>
  )
}
