import { useState } from "preact/hooks";
import "@/utils/iconify";
import { Icon } from "@iconify-icon/react";
import { signIn } from "auth-astro/client";

export default function Login() {
  const [error, setError] = useState("");
  const handleSocialLogin = async (provider: string) => {
    try {
      await signIn(provider);
    } catch (error: unknown) {
      setError(`用 ${provider} 登录没有成功：${(error as Error).message}`);
    }
  };

  return (
    <div class="login">
      <p class="lead">用社交账号继续，登录之后就可以在文章下面评论。</p>

      {error && (
        <p class="form__help" data-state="error" aria-live="polite">
          {error}
        </p>
      )}

      <div class="login__actions">
        <button
          class="btn btn--quiet"
          type="button"
          onClick={() => handleSocialLogin("github")}
        >
          <Icon class="login__icon" icon="line-md:github-loop" />用 GitHub 登录
        </button>

        <button
          class="btn btn--quiet"
          type="button"
          onClick={() => handleSocialLogin("google")}
        >
          <Icon class="login__icon" icon="mdi:google" />用 Google 登录
        </button>
      </div>

      <p class="login__note">
        继续即表示你同意 <a href="/privacy">隐私与条款</a>。
      </p>
    </div>
  );
}
