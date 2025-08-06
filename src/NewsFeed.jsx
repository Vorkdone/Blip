import React, { useState, useRef, useCallback, useEffect } from 'react';

// Mock data generator
const generateMockArticles = (count, startId = 0) => {
  const tagsList = [
    ['Tech', 'AI'],
    ['World', 'Politics'],
    ['Health'],
    ['Sports', 'Football'],
    ['Business', 'Finance'],
    ['Science'],
    ['Travel'],
    ['Culture', 'Art'],
    ['Education'],
    ['Environment'],
  ];
  return Array.from({ length: count }, (_, i) => {
    const id = startId + i;
    return {
      id,
      title: `Sample News Title ${id + 1}`,
      snippet: `This is a short snippet for news article ${id + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.`,
      tags: tagsList[id % tagsList.length],
      timestamp: new Date(Date.now() - id * 3600 * 1000).toLocaleString(),
      source: `https://news.example.com/article/${id + 1}`,
    };
  });
};

const INITIAL_LOAD = 5;
const LOAD_MORE = 5;
const TOTAL_ARTICLES = 20;

const Blip = () => {
  const [articles, setArticles] = useState(() => generateMockArticles(INITIAL_LOAD));
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(false);
  const observer = useRef();
  const lastArticleRef = useCallback(
    node => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new window.IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasMore) {
          loadMoreArticles();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );

  const loadMoreArticles = () => {
    setLoading(true);
    setTimeout(() => {
      setArticles(prev => {
        const nextId = prev.length;
        const remaining = TOTAL_ARTICLES - nextId;
        const toLoad = Math.min(LOAD_MORE, remaining);
        if (toLoad <= 0) {
          setHasMore(false);
          return prev;
        }
        return [...prev, ...generateMockArticles(toLoad, nextId)];
      });
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    if (articles.length >= TOTAL_ARTICLES) {
      setHasMore(false);
    }
  }, [articles]);

  // Refresh articles when title is clicked
  const handleTitleClick = () => {
    setArticles(generateMockArticles(INITIAL_LOAD));
    setHasMore(true);
  };

  return (
    <div className={`newsfeed-container${dark ? ' dark' : ''}`}> 
      <div className="blip-header">
        <h2 className="blip-title" onClick={handleTitleClick} title="Refresh content">Blip</h2>
        <button className="theme-toggle" onClick={() => setDark(d => !d)}>
          {dark ? '🌙 Dark' : '☀️ Light'}
        </button>
      </div>
      <div className="news-list">
        {articles.map((article, idx) => {
          const isLast = idx === articles.length - 1;
          return (
            <div
              className="news-card"
              key={article.id}
              ref={isLast && hasMore ? lastArticleRef : null}
            >
              <div className="news-header">
                <h3>{article.title}</h3>
                <span className="news-timestamp">{article.timestamp}</span>
              </div>
              <p className="news-snippet">{article.snippet}</p>
              <div className="news-tags">
                {article.tags.map(tag => (
                  <span className="news-tag" key={tag}>{tag}</span>
                ))}
              </div>
              <a className="news-source" href={article.source} target="_blank" rel="noopener noreferrer">
                Read more
              </a>
            </div>
          );
        })}
        {loading && (
          <div className="news-loading">
            <div className="spinner"></div>
            <span>Loading more articles...</span>
          </div>
        )}
        {!hasMore && (
          <div className="news-end">No more articles.</div>
        )}
      </div>
      <style>{`
        html, body, #root, .newsfeed-container {
          height: 100%;
          min-height: 100vh;
        }
        .newsfeed-container {
          width: 100vw;
          height: 100vh;
          min-width: 320px;
          min-height: 100vh;
          max-width: 1920px;
          max-height: 1080px;
          margin: 0 auto;
          padding: 0;
          background: #fff;
          border-radius: 0;
          box-shadow: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          overflow: hidden;
          transition: background 0.3s, color 0.3s;
        }
        .newsfeed-container.dark {
          background: #181a1b;
          color: #e5e7eb;
        }
        .blip-header {
          width: 100vw;
          max-width: 100vw;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.5rem 2rem 0.5rem 2rem;
        }
        .blip-title {
          font-size: 2.5rem;
          font-weight: 900;
          letter-spacing: 0.05em;
          cursor: pointer;
          margin: 0;
          user-select: none;
          transition: color 0.2s;
        }
        .blip-title:hover {
          color: #2563eb;
        }
        .theme-toggle {
          background: none;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          padding: 0.5em 1.2em;
          font-size: 1.1em;
          cursor: pointer;
          color: inherit;
          transition: background 0.2s, border 0.2s;
        }
        .newsfeed-container.dark .theme-toggle {
          border: 1px solid #333;
          background: #23272a;
        }
        .news-list {
          width: 100vw;
          height: 100vh;
          max-width: 100vw;
          max-height: 100vh;
          overflow-y: scroll;
          scroll-snap-type: y mandatory;
          -webkit-overflow-scrolling: touch;
        }
        .news-card {
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          padding: 2.5rem 2rem;
          background: #f9fafb;
          box-shadow: 0 4px 24px rgba(0,0,0,0.07);
          width: 100vw;
          max-width: 700px;
          min-height: 100vh;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          transition: box-shadow 0.2s, border 0.2s, background 0.3s, color 0.3s;
          scroll-snap-align: start;
        }
        .newsfeed-container.dark .news-card {
          background: #23272a;
          border: 2px solid #333;
          color: #e5e7eb;
        }
        .news-card:hover {
          box-shadow: 0 8px 32px rgba(37,99,235,0.12);
          border: 2px solid #2563eb;
        }
        .news-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 1.2rem;
          width: 100%;
        }
        .news-header h3 {
          font-size: 2rem;
          font-weight: 700;
          margin: 0;
        }
        .news-timestamp {
          font-size: 1.1em;
          color: #888;
        }
        .newsfeed-container.dark .news-timestamp {
          color: #b0b0b0;
        }
        .news-snippet {
          margin: 0.7rem 0 1.2rem 0;
          color: #333;
          font-size: 1.15rem;
          line-height: 1.7;
        }
        .newsfeed-container.dark .news-snippet {
          color: #e5e7eb;
        }
        .news-tags {
          margin-bottom: 0.7rem;
        }
        .news-tag {
          display: inline-block;
          background: #e3e8f0;
          color: #3b4252;
          border-radius: 4px;
          padding: 0.3em 1em;
          font-size: 1em;
          margin-right: 0.7em;
        }
        .newsfeed-container.dark .news-tag {
          background: #353b48;
          color: #e5e7eb;
        }
        .news-source {
          color: #2563eb;
          text-decoration: none;
          font-weight: 600;
          font-size: 1.1em;
        }
        .newsfeed-container.dark .news-source {
          color: #90cdf4;
        }
        .news-source:hover {
          text-decoration: underline;
        }
        .news-loading, .news-end {
          width: 100vw;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          scroll-snap-align: start;
        }
        .spinner {
          width: 22px;
          height: 22px;
          border: 3px solid #e0e0e0;
          border-top: 3px solid #2563eb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .news-end {
          text-align: center;
          color: #888;
          margin: 1.5em 0 0.5em 0;
        }
        @media (max-width: 700px) {
          .news-card {
            padding: 1.2rem 0.5rem;
          }
          .blip-header {
            padding: 1rem 0.5rem 0.5rem 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Blip;