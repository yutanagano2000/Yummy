"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function LoginForm() {
    // コンポーネント内で状態(state)を管理するための機能
    // useStateを配列を返すので、分割代入で受け取る
    // [現在の値、値を更新する関数]
    // つまりconstで変数を定義することで、現在の値と更新関数を紐づける
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
  // フォーム送信時に実行される関数を定義している
  // 通常HTMLのフォームを送信すると、ページがリロードされるが、preventDefaultにすることで、デフォルト動作を止めることができる。
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // フォーム送信時にはローディング処理を実行する。
    setIsLoading(true);
    
    try {
      // テスト環境での簡易認証
      if (email === "test" && password === "test") {
        console.log("ログイン成功！", { email, password });
        // ログイン成功時の処理
        // 例: alert("ログインに成功しました！");
        // 例: router.push("/dashboard"); // Next.jsのルーターでダッシュボードへ遷移
      } else {
        console.error("ログイン失敗: メールアドレスまたはパスワードが間違っています");
        // エラー表示の処理
        alert("メールアドレスまたはパスワードが間違っています");
      }
    } catch (error) {
      console.error("ログインエラー", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-[350px] gap-10 h-[400px]">
      <CardHeader>
        <CardTitle className="text-2xl text-left">Login</CardTitle>
        <CardDescription>
          アカウントにログインしてください
        </CardDescription>
      </CardHeader>
      <CardContent className="gap-30">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
            //   type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <Button 
            type="submit" 
            className="w-full mt-5"
            disabled={isLoading}
          >
            {isLoading ? "Loading" : "Login"}
                  </Button>
        </form>
      </CardContent>
    </Card>
  );
}