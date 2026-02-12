"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { IconHeart, IconSparkles } from "@tabler/icons-react";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const salonName = formData.get("salonName") as string;

    const supabase = createClient();

    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          salon_name: salonName,
        },
      },
    });

    if (authError) {
      if (authError.message.includes("already registered")) {
        setError("このメールアドレスは既に登録されています");
      } else {
        setError("登録に失敗しました。もう一度お試しください");
      }
      setIsLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#fff5f8] via-[#ffe8f0] to-[#fce4ec] p-4">
      {/* 装飾 */}
      <div className="fixed top-10 left-10 opacity-20">
        <IconHeart className="w-16 h-16 text-[#ff6b9d]" />
      </div>
      <div className="fixed bottom-10 right-10 opacity-20">
        <IconSparkles className="w-20 h-20 text-[#ffb347]" />
      </div>

      <Card className="w-full max-w-[400px] border-2 border-[#f8bbd9] shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-[#ff8fab] to-[#f8a5c2]">
              <IconHeart className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-black text-[#5c3d4e]">新規登録</CardTitle>
          <CardDescription className="text-[#8b7082]">
            アカウントを作成してはじめましょう
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name" className="text-[#5c3d4e] font-bold">お名前</Label>
              <Input
                id="name"
                name="name"
                placeholder="山田 花子"
                required
                disabled={isLoading}
                className="border-[#e8b4c8] focus:border-[#ff8fab]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#5c3d4e] font-bold">メールアドレス</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="example@email.com"
                required
                disabled={isLoading}
                className="border-[#e8b4c8] focus:border-[#ff8fab]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#5c3d4e] font-bold">パスワード</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="6文字以上"
                required
                minLength={6}
                disabled={isLoading}
                className="border-[#e8b4c8] focus:border-[#ff8fab]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="salonName" className="text-[#5c3d4e] font-bold">
                サロン名 <span className="text-[#8b7082] font-normal">(任意)</span>
              </Label>
              <Input
                id="salonName"
                name="salonName"
                placeholder="ビューティーサロン Yummy"
                disabled={isLoading}
                className="border-[#e8b4c8] focus:border-[#ff8fab]"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:from-[#ff7a9e] hover:to-[#f596b5] text-white font-bold py-3 rounded-xl"
            >
              {isLoading ? "登録中..." : "アカウントを作成"}
            </Button>

            <p className="text-center text-sm text-[#8b7082]">
              既にアカウントをお持ちの方は{" "}
              <Link href="/login" className="text-[#ff6b9d] font-bold hover:underline">
                ログイン
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
