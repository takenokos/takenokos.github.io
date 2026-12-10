import { useState, useEffect } from "preact/hooks";
import { marked } from "marked";
import DOMPurify from "dompurify";
import MdEditor from "./ui/MdEditor";

interface CommentSectionProps {
  postId: string;
  isLogin?: Boolean;
}

export default function CommentSection({
  postId,
  isLogin,
}: CommentSectionProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadComments() {
      try {
        const response = await fetch(`/api/comments/${postId}`);
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) {
          setError("评论没有载入成功，刷新页面试一次。");
        } else {
          setComments(data);
        }
        setIsLoading(false);
      } catch (err) {
        setError("评论没有载入成功，刷新页面试一次。");
        setIsLoading(false);
      }
    }
    loadComments();
  }, [postId]);

  const handleSubmit = async (event: Event) => {
    event.preventDefault();
    if (!isLogin) {
      setError("登录之后才能评论。");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`/api/comments/${postId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentText: newComment }),
      });
      if (response.ok) {
        const newCommentData = await response.json();
        setComments([...comments, ...newCommentData]);
        setNewComment("");
      } else {
        setError("评论没有发出去，过一分钟再试。");
      }
    } catch (err) {
      setError("评论没有发出去，过一分钟再试。");
      console.log(err);
    } finally {
      setSubmitting(false);
    }
  };

  const parseMd = (markdown: string) => {
    const rawHtml = marked.parse(markdown); // Parse Markdown to HTML
    return DOMPurify.sanitize(rawHtml as string); // Sanitize the HTML to prevent XSS
  };

  return (
    <section class="comments" aria-labelledby="comments-title">
      <h2 id="comments-title" class="comments__title">
        评论
      </h2>

      {isLoading ? (
        <p class="comments__state">正在载入评论…</p>
      ) : error && comments.length === 0 ? (
        <p class="comments__state" role="status">
          {error}
        </p>
      ) : (
        <>
          {comments.length === 0 ? (
            <p class="comments__state">还没有评论，第一条留给你。</p>
          ) : (
            <ul class="comment-list">
              {comments.map((comment: any) => (
                <li key={comment.id} class="comment-item">
                  <img
                    class="comment-item__avatar"
                    src={comment.avatar}
                    width="40"
                    height="40"
                    alt=""
                  />
                  <div class="comment-item__body">
                    <p class="comment-item__meta">
                      <strong>{comment.username}</strong>
                      <time datetime={comment.createdAt}>
                        {new Date(comment.createdAt).toLocaleString()}
                      </time>
                    </p>
                    <div
                      class="prose prose--comment"
                      dangerouslySetInnerHTML={{
                        __html: parseMd(comment.commentText),
                      }}
                    ></div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {isLogin ? (
            <form class="comment-form" onSubmit={handleSubmit}>
              <MdEditor
                value={newComment}
                setValue={setNewComment}
                placeholder="写下你的评论，支持 Markdown。"
              />
              {error && (
                <p class="form__help" data-state="error" aria-live="polite">
                  {error}
                </p>
              )}
              <button class="btn" type="submit" disabled={submitting}>
                {submitting ? "发送中" : "发表评论"}
              </button>
            </form>
          ) : (
            <p class="comment-form__gate">
              <a class="btn" href="/login">
                登录后评论
              </a>
            </p>
          )}
        </>
      )}
    </section>
  );
}
