import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_URL = 'https://www.kerismy.com'

const DEFAULT_META = {
  title: 'KERIS MY — Kelantan Education Resource Initiative for Students',
  description: 'KERIS empowers Malaysian and Kelantanese post-SPM students with curated scholarships, scholar stories, resume templates, and essay guides.',
  robots: 'index, follow',
}

function getRouteMeta(pathname) {
  if (pathname.startsWith('/admin')) {
    return {
      title: 'Admin Portal | KERIS MY',
      description: 'Protected KERIS administrative dashboard.',
      robots: 'noindex, nofollow',
    }
  }
  if (pathname.startsWith('/scholarships')) {
    return {
      title: 'Scholarships for Malaysian Students | KERIS MY',
      description: 'Browse curated scholarships for Malaysian students filtered by status, eligibility, course, and study destination.',
      robots: 'index, follow',
    }
  }
  if (pathname.startsWith('/scholars')) {
    return {
      title: 'Malaysian Scholars Directory | KERIS MY',
      description: 'Meet Kelantanese and Malaysian scholars across universities worldwide and learn from their academic journeys.',
      robots: 'index, follow',
    }
  }
  if (pathname.startsWith('/news')) {
    return {
      title: 'News & Events | KERIS MY',
      description: 'Latest KERIS announcements, flagship event recaps, mock interviews, and scholarship updates.',
      robots: 'index, follow',
    }
  }
  if (pathname === '/resume') {
    return {
      title: 'Scholarship Resume Templates | KERIS MY',
      description: 'Download standardized resume templates tailored for Malaysian scholarship and university applications.',
      robots: 'index, follow',
    }
  }
  if (pathname === '/essay') {
    return {
      title: 'Scholarship Essay Repository | KERIS MY',
      description: 'Explore successful scholarship essays, personal statements, and writing guides curated by KERIS.',
      robots: 'index, follow',
    }
  }
  return DEFAULT_META
}

function setMetaTag(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attrName, attrValue)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

export default function RouteMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = getRouteMeta(pathname)
    const canonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`

    document.title = meta.title
    setMetaTag('name', 'description', meta.description)
    setMetaTag('name', 'robots', meta.robots)
    setMetaTag('property', 'og:title', meta.title)
    setMetaTag('property', 'og:description', meta.description)
    setMetaTag('property', 'og:url', canonical)
    setMetaTag('name', 'twitter:title', meta.title)
    setMetaTag('name', 'twitter:description', meta.description)
    setCanonical(canonical)
  }, [pathname])

  return null
}
