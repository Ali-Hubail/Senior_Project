"use client";

import { Eye, Mail, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@repo/ui/components/form";
import { Input } from "@repo/ui/components/input";
import { signInSchema } from "@repo/validators";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useToast } from "@repo/ui/hooks/use-toast";
import { ErrorContext } from "@better-fetch/fetch";

export default function SignIn() {
  const router = useRouter();
  const { toast } = useToast();
  const [pendingCredentials, setPendingCredentials] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleCredentialsSignIn = async (
    values: z.infer<typeof signInSchema>,
  ) => {
    await authClient.signIn.email(
      {
        email: values.email,
        password: values.password,
      },
      {
        onRequest: () => {
          setPendingCredentials(true);
        },
        onSuccess: async () => {
          toast({
            title: "Welcome back!",
            description: "You've successfully signed in.",
            variant: "default",
          });
          router.push("/dashboard");
          router.refresh();
        },
        onError: (ctx: ErrorContext) => {
          toast({
            title: "Authentication failed",
            description:
              ctx.error.message ??
              "Invalid email or password. Please try again.",
            variant: "destructive",
          });
        },
      },
    );
    setPendingCredentials(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-100 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-green-200 rounded-full translate-y-1/2 -translate-x-1/2 opacity-50"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-green-50 rounded-full opacity-30"></div>
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-green-100 rounded-full opacity-40"></div>
      </div>

      <div className="w-full max-w-2xl relative">
        {/* Card with shadow and glass effect */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          {/* Header section with wave design */}
          <div className="relative bg-gradient-to-r from-green-400 to-green-600 pt-16 pb-20">
            <div className="absolute bottom-0 left-0 w-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1440 320"
                className="w-full h-20 text-white"
              >
                <path
                  fill="currentColor"
                  fillOpacity="1"
                  d="M0,128L48,144C96,160,192,192,288,186.7C384,181,480,139,576,138.7C672,139,768,181,864,181.3C960,181,1056,139,1152,122.7C1248,107,1344,117,1392,122.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                ></path>
              </svg>
            </div>
            <div className="px-8 text-center relative z-10">
              <h2 className="text-4xl font-bold text-white mb-3">
                Welcome back
              </h2>
              <p className="text-green-50 text-lg">
                Sign in to Manage Your Club
              </p>
            </div>
          </div>

          {/* Form section */}
          <div className="px-12 py-10 -mt-6 relative z-20">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleCredentialsSignIn)}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <label className="text-gray-700 font-medium text-lg flex items-center gap-2">
                    <Mail className="h-5 w-5 text-green-500" />
                    Email
                  </label>
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            className="py-7 px-6 text-lg bg-white border-gray-200 rounded-xl focus:border-green-500 focus:ring-green-500 transition-all shadow-sm"
                            type="email"
                            placeholder="Your university email"
                            {...field}
                            autoComplete="email"
                          />
                        </FormControl>
                        <FormMessage className="text-red-500 text-base mt-2" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-gray-700 font-medium text-lg flex items-center gap-2">
                    <Lock className="h-5 w-5 text-green-500" />
                    Password
                  </label>
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input
                              className="py-7 px-6 text-lg bg-white border-gray-200 rounded-xl focus:border-green-500 focus:ring-green-500 transition-all shadow-sm"
                              type={showPassword ? "text" : "password"}
                              placeholder="Your password"
                              {...field}
                              autoComplete="current-password"
                            />
                            <button
                              type="button"
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                            >
                              <Eye className="h-6 w-6" />
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-red-500 text-base mt-2" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end"></div>

                <button
                  type="submit"
                  disabled={pendingCredentials}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium text-lg py-6 rounded-xl transition-all shadow-lg hover:shadow-xl active:shadow-md active:translate-y-0.5 transform"
                >
                  {pendingCredentials ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      Sign in
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </span>
                  )}
                </button>
              </form>
            </Form>
          </div>
        </div>

        {/* Decorative dots */}
        <div className="absolute -right-4 top-1/3 flex flex-col gap-2">
          <div className="w-3 h-3 rounded-full bg-green-300"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <div className="absolute -left-4 bottom-1/3 flex flex-col gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-300"></div>
        </div>
      </div>
    </div>
  );
}
