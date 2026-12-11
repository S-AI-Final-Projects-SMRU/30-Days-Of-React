import React from 'react'
import { BrowserRouter, Link, Route, Routes, useParams } from 'react-router-dom'

export const TOPICS = [
  {
    id: 'hooks',
    title: 'React Hooks',
    summary: 'Manage state and side effects in function components.',
  },
  {
    id: 'router',
    title: 'React Router',
    summary: 'Declarative client-side routing for React apps.',
  },
  {
    id: 'context',
    title: 'React Context',
    summary: 'Share values across the component tree without prop drilling.',
  },
]

function Home() {
  return (
    <section data-testid="home-view">
      <h1 data-testid="view-title">Home</h1>
      <p data-testid="view-summary">Select a topic to view its details.</p>
      <ul>
        {TOPICS.map((topic) => (
          <li key={topic.id}>
            <Link to={`/topics/${topic.id}`} data-testid={`link-${topic.id}`}>
              {topic.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function NotFound({ label = 'page' }) {
  return (
    <section data-testid="not-found-view">
      <h1 data-testid="view-title">Not found</h1>
      <p data-testid="view-summary">No {label} matched this route.</p>
      <Link to="/" data-testid="back-home-link">
        Return Home
      </Link>
    </section>
  )
}

function TopicDetail() {
  const { id } = useParams()
  const topic = TOPICS.find((item) => item.id === id)

  if (!topic) {
    return <NotFound label={`topic "${id}"`} />
  }

  return (
    <article data-testid="detail-view">
      <h1 data-testid="view-title">{topic.title}</h1>
      <p data-testid="view-summary">{topic.summary}</p>
      <Link to="/" data-testid="back-home-link">
        Return Home
      </Link>
    </article>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px' }}>
        <nav aria-label="Main navigation" style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <Link to="/" data-testid="nav-home">
            Home
          </Link>
          <Link to="/topics/hooks" data-testid="nav-hooks">
            Hooks
          </Link>
          <Link to="/topics/router" data-testid="nav-router">
            Router
          </Link>
          <Link to="/topics/unknown-id" data-testid="nav-unknown">
            Unknown Topic
          </Link>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/topics/:id" element={<TopicDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
