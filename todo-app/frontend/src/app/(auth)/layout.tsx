import { CheckSquare } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary-foreground">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary-foreground/20">
            <CheckSquare className="w-6 h-6" />
          </div>
          <span className="font-bold text-2xl">TaskFlow</span>
        </Link>

        <div className="space-y-6">
          <blockquote className="text-xl text-primary-foreground/90 leading-relaxed">
            &ldquo;TaskFlow has transformed how I manage my daily tasks.
            The intuitive interface and powerful features make staying
            organized effortless.&rdquo;
          </blockquote>
          <div className="text-primary-foreground/80">
            <p className="font-semibold">Sarah Johnson</p>
            <p className="text-sm">Product Manager at TechCorp</p>
          </div>
        </div>

        <p className="text-sm text-primary-foreground/60">
          2024 TaskFlow. All rights reserved.
        </p>
      </div>

      {/* Right side - Auth forms */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <CheckSquare className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-bold text-2xl">TaskFlow</span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
