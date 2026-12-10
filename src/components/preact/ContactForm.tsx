import { useState } from "preact/hooks";

interface FormData {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface ApiResponse {
  error?: string;
  success?: boolean;
}

export default function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [state, setState] = useState<"idle" | "error" | "success">("idle");
  const [submitMessage, setSubmitMessage] = useState<string>("");

  const handleChange = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    const { name, value } = target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = (): boolean => {
    const formErrors: FormErrors = {};
    if (!formData.name.trim()) formErrors.name = "名字要填。";
    if (!formData.email.trim()) {
      formErrors.email = "邮箱要填。";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      formErrors.email = "邮箱地址看起来不完整。";
    }
    if (!formData.message.trim()) formErrors.message = "留言内容要填。";
    setErrors(formErrors);
    return Object.keys(formErrors).length === 0;
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    setState("idle");
    setSubmitMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data: ApiResponse = await response.json();

      if (response.ok && data.success) {
        setState("success");
        setSubmitMessage("留言已经发出去了，谢谢。");
        setFormData({ name: "", email: "", message: "" });
      } else {
        setState("error");
        setSubmitMessage(data.error || "留言没有发出去，过一分钟再试。");
      }
    } catch (error) {
      setState("error");
      setSubmitMessage("留言没有发出去，过一分钟再试。");
      console.error("Submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form class="form" onSubmit={handleSubmit} novalidate>
      <div class="form__field">
        <label for="name">名字</label>
        <input
          class="field"
          type="text"
          id="name"
          name="name"
          autocomplete="name"
          value={formData.name}
          onInput={handleChange}
          aria-invalid={errors.name ? "true" : undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        <p class="form__help" id="name-error" data-state="error">
          {errors.name}
        </p>
      </div>

      <div class="form__field">
        <label for="email">邮箱</label>
        <input
          class="field"
          type="email"
          id="email"
          name="email"
          autocomplete="email"
          value={formData.email}
          onInput={handleChange}
          aria-invalid={errors.email ? "true" : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        <p class="form__help" id="email-error" data-state="error">
          {errors.email}
        </p>
      </div>

      <div class="form__field">
        <label for="message">留言</label>
        <textarea
          class="field"
          id="message"
          name="message"
          rows={6}
          value={formData.message}
          onInput={handleChange}
          aria-invalid={errors.message ? "true" : undefined}
          aria-describedby={errors.message ? "message-error" : undefined}
        ></textarea>
        <p class="form__help" id="message-error" data-state="error">
          {errors.message}
        </p>
      </div>

      <p class="form__help" data-state={state} aria-live="polite">
        {submitMessage}
      </p>

      <button class="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "发送中" : "发送留言"}
      </button>
    </form>
  );
}
