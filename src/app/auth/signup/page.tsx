import SignupForm from '@/components/auth/SignupForm';
import { Brain, Sparkles } from 'lucide-react';

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-aiml-violet/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-aiml-blue/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-aiml-blue/20 to-aiml-violet/20 border border-aiml-blue/30 mb-4 shadow-glow">
            <Brain className="w-8 h-8 text-aiml-blue" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-aiml-blue via-cyan-300 to-aiml-violet bg-clip-text text-transparent">
            AIML Reports
          </h1>
          <p className="text-aiml-muted text-sm mt-1 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Department Daily Progress Tracker
          </p>
        </div>

        <div className="glass-card p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-aiml-text">Create account</h2>
            <p className="text-sm text-aiml-muted mt-1">Join the AIML department tracker</p>
          </div>
          <SignupForm />
        </div>

        <p className="text-center text-xs text-aiml-muted mt-6">
          AIML Department &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
