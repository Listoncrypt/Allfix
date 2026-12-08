document.addEventListener('DOMContentLoaded', async () => {
  const postsContainer = document.getElementById('blogPosts');
  if (!postsContainer) return;

  function showEmptyState(message) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center; color:#56645A; padding:3rem 1.5rem; background:#F7FAF7; border:1px solid #E2E7E3; border-radius:16px;';
    const title = document.createElement('h2');
    title.textContent = 'Our blog is coming soon.';
    title.style.cssText = 'margin:0 0 .6rem; color:#151B17;';
    const detail = document.createElement('p');
    detail.textContent = message;
    detail.style.margin = '0';
    empty.append(title, detail);
    postsContainer.replaceChildren(empty);
  }

  try {
    const response = await fetch('/api/blog-posts');
    const result = await response.json();
    if (!response.ok || !result.success || !Array.isArray(result.posts) || result.posts.length === 0) {
      showEmptyState('We’re preparing useful stories, tips, and updates. Please check back soon.');
      return;
    }

    const fragment = document.createDocumentFragment();
    result.posts.forEach(post => {
      const article = document.createElement('article');
      article.id = /^[a-z0-9-]+$/i.test(post.slug || '') ? post.slug : '';
      article.style.cssText = 'background:#fff; border:1px solid #E2E7E3; border-radius:16px; padding:clamp(1.25rem, 4vw, 2rem); box-shadow:0 8px 28px rgba(12,16,13,.04);';

      const published = document.createElement('time');
      const dateValue = post.publishedAt || post.createdAt;
      if (dateValue && !Number.isNaN(new Date(dateValue).getTime())) {
        published.dateTime = new Date(dateValue).toISOString();
        published.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(dateValue));
      }
      published.style.cssText = 'display:block; color:#16883D; font-size:.85rem; font-weight:700; margin-bottom:.65rem;';

      const title = document.createElement('h2');
      title.textContent = post.title || '';
      title.style.cssText = 'margin:0 0 .65rem; font-size:clamp(1.35rem, 4vw, 1.8rem); color:#151B17;';

      let cover = null;
      if (post.coverImage) {
        cover = document.createElement('img');
        cover.src = post.coverImage;
        cover.alt = post.title ? `${post.title} cover image` : 'Blog cover image';
        cover.loading = 'lazy';
        cover.style.cssText = 'display:block; width:100%; max-height:420px; object-fit:cover; border-radius:12px; margin:0 0 1.25rem;';
      }

      const excerpt = document.createElement('p');
      excerpt.textContent = post.excerpt || '';
      excerpt.style.cssText = 'margin:0 0 1rem; color:#56645A; line-height:1.7; font-weight:600;';

      const content = document.createElement('div');
      content.textContent = post.content || '';
      content.style.cssText = 'white-space:pre-wrap; color:#364139; line-height:1.8; overflow-wrap:anywhere;';

      article.append(published);
      if (cover) article.append(cover);
      article.append(title, excerpt, content);
      fragment.append(article);
    });
    postsContainer.replaceChildren(fragment);
    if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) target.scrollIntoView({ block: 'start' });
    }
  } catch (_) {
    showEmptyState('We’re preparing useful stories, tips, and updates. Please check back soon.');
  }
});
