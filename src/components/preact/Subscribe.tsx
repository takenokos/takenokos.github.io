import { useState } from "preact/hooks";

type State = "idle" | "error" | "success";

export default function Subscribe() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const input = form.querySelector("input") as HTMLInputElement;

    if (!input.checkValidity()) {
      input.setAttribute("aria-invalid", "true");
      setState("error");
      setMessage("这个邮箱地址看起来不完整，写成 name@example.com 的样子。");
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");

    setLoading(true);
    setState("idle");
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (data.success) {
        setState("success");
        setMessage("已订阅。");
        setEmail("");
      } else {
        setState("error");
        setMessage(data.error || "订阅没有成功。");
      }
    } catch (err) {
      setState("error");
      setMessage("订阅没有成功，过一分钟再试。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form class="signup" onSubmit={handleSubmit} novalidate>
      <label class="form__label" for="subscribe-email">
        订阅更新
      </label>
      <div class="signup__row">
        <input
          id="subscribe-email"
          class="field"
          type="email"
          autocomplete="email"
          required
          value={email}
          onInput={(e: Event) => setEmail((e.target as HTMLInputElement).value)}
        />
        <button class="btn btn--quiet" type="submit" disabled={loading}>
          {loading ? "订阅中" : "订阅"}
        </button>
      </div>
      <p class="signup__help" data-state={state} aria-live="polite">
        {message}
      </p>
    </form>
  );
}
