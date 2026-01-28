"use client";

import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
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
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useToast } from "@repo/ui/hooks/use-toast";
import { ErrorContext } from "@better-fetch/fetch";
import { motion } from "framer-motion";

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.6,
      ease: easeOutExpo,
    },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: easeOutExpo,
    },
  },
};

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
          router.push("/");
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-gray-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-200/40 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl animate-float"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-green-300/30 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl animate-float-reverse"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-100/40 rounded-full blur-2xl animate-float-slow"></div>
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-green-100/50 rounded-full blur-2xl animate-pulse-slow"></div>
        <div className="absolute top-1/2 right-1/3 w-32 h-32 bg-teal-100/30 rounded-full blur-xl animate-float-reverse"></div>
      </div>

      <motion.div
        className="w-full max-w-2xl relative"
        initial="hidden"
        animate="visible"
        variants={scaleIn}
      >
        {/* Card with shadow and glass effect */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden border border-white/50">
          {/* Header section with gradient background */}
          <motion.div
            className="bg-gradient-to-r from-green-500 via-emerald-500 to-green-600 pt-16 pb-16 px-10 text-center relative overflow-hidden"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: easeOutExpo }}
          >
            {/* Subtle animated pattern overlay */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-4 left-10 w-20 h-20 border-2 border-white rounded-full animate-pulse-slow"></div>
              <div className="absolute bottom-6 right-14 w-16 h-16 border-2 border-white rounded-full animate-float"></div>
              <div className="absolute top-8 right-1/3 w-10 h-10 border border-white rounded-full animate-float-reverse"></div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: easeOutExpo }}
            >
              <h2 className="text-5xl font-bold text-white mb-3 tracking-tight">
                Welcome back
              </h2>
              <p className="text-green-100 text-xl font-light">
                Sign in to Manage Your Club
              </p>
            </motion.div>
          </motion.div>

          {/* Form section */}
          <div className="px-14 py-12 relative z-10">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleCredentialsSignIn)}
                className="space-y-8"
              >
                <motion.div
                  className="space-y-3"
                  custom={0}
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                >
                  <label className="text-gray-700 font-medium text-xl flex items-center gap-2">
                    <Mail className="h-6 w-6 text-green-500" />
                    Email
                  </label>
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            className="py-8 px-6 text-xl bg-white/70 border-gray-200 rounded-xl focus:border-green-500 focus:ring-green-500 transition-all duration-300 shadow-sm hover:shadow-md hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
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
                </motion.div>

                <motion.div
                  className="space-y-3"
                  custom={1}
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                >
                  <label className="text-gray-700 font-medium text-xl flex items-center gap-2">
                    <Lock className="h-6 w-6 text-green-500" />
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
                              className="py-8 px-6 text-xl bg-white/70 border-gray-200 rounded-xl focus:border-green-500 focus:ring-green-500 transition-all duration-300 shadow-sm hover:shadow-md hover:border-green-300 focus:shadow-lg focus:shadow-green-100"
                              type={showPassword ? "text" : "password"}
                              placeholder="Your password"
                              {...field}
                              autoComplete="current-password"
                            />
                            <button
                              type="button"
                              className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-green-500 transition-colors duration-200"
                              onClick={() => setShowPassword(!showPassword)}
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                            >
                              {showPassword ? (
                                <EyeOff className="h-7 w-7" />
                              ) : (
                                <Eye className="h-7 w-7" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-red-500 text-base mt-2" />
                      </FormItem>
                    )}
                  />
                </motion.div>

                <motion.div
                  custom={2}
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                >
                  <motion.button
                    type="submit"
                    disabled={pendingCredentials}
                    className="w-full bg-gradient-to-r from-green-500 via-emerald-500 to-green-600 hover:from-green-600 hover:via-emerald-600 hover:to-green-700 text-white font-medium text-xl py-7 rounded-xl transition-all duration-300 shadow-lg shadow-green-200/50 hover:shadow-xl hover:shadow-green-300/50 disabled:opacity-70 disabled:cursor-not-allowed"
                    whileHover={{ scale: pendingCredentials ? 1 : 1.01 }}
                    whileTap={{ scale: pendingCredentials ? 1 : 0.98 }}
                  >
                    {pendingCredentials ? (
                      <span className="flex items-center justify-center">
                        <svg
                          className="animate-spin -ml-1 mr-3 h-6 w-6 text-white"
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
                        <ArrowRight className="ml-3 h-6 w-6" />
                      </span>
                    )}
                  </motion.button>
                </motion.div>
              </form>
            </Form>
          </div>
        </div>

        {/* Animated decorative dots */}
        <motion.div
          className="absolute -right-4 top-1/3 flex flex-col gap-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.5, ease: "easeOut" }}
        >
          {[300, 400, 500].map((shade, i) => (
            <motion.div
              key={shade}
              className={`w-3 h-3 rounded-full bg-green-${shade}`}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.3,
                ease: "easeInOut",
              }}
            ></motion.div>
          ))}
        </motion.div>
        <motion.div
          className="absolute -left-4 bottom-1/3 flex flex-col gap-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.5, ease: "easeOut" }}
        >
          {[500, 400, 300].map((shade, i) => (
            <motion.div
              key={shade}
              className={`w-3 h-3 rounded-full bg-green-${shade}`}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.3 + 0.5,
                ease: "easeInOut",
              }}
            ></motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
