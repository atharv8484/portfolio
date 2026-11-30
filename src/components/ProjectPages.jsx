import { useRef, useState } from 'react';
import { usePortfolioContent } from '../data/contentStore.js';

const EXPANDABLE_TEXT_LENGTH = 360;

function ExpandableText({ text }) {
  const [expanded, setExpanded] = useState(false);
  const content = typeof text === 'string' ? text : '';
  if (content.length <= EXPANDABLE_TEXT_LENGTH) return <p>{content}</p>;

  const previewEnd = content.lastIndexOf(' ', EXPANDABLE_TEXT_LENGTH);
  const preview = content.slice(0, previewEnd > 0 ? previewEnd : EXPANDABLE_TEXT_LENGTH);
  return (
    <>
      <p>{expanded ? content : `${preview.trimEnd()}…`}</p>
      <button className="project-text-toggle" type="button" onClick={() => setExpanded((value) => !value)}>
        See {expanded ? 'less' : 'more'}
      </button>
    </>
  );
}

function ProjectLinks({ project }) {
  const links = [
    project.github && { label: 'GitHub', href: project.github, temporary: project.githubTemporary },
    project.website && { label: 'Site', href: project.website, temporary: project.websiteTemporary },
    project.youtube && { label: 'YouTube', href: project.youtube, temporary: project.youtubeTemporary },
    project.instagram && { label: 'Instagram', href: project.instagram, temporary: project.instagramTemporary },
  ].filter(Boolean);
  if (!links.length && !project.journey) return null;
  return (
    <section className="project-links">
      <h2>Links</h2>
      <ul className="project-action-list">
        {links.map(({ label, href, temporary }) => (
          <li key={label}><a className="project-button" href={href} target="_blank" rel="noopener noreferrer" title={temporary ? 'Temporary placeholder link' : label}>{label}</a></li>
        ))}
        {project.journey && <li><a className="project-button" href={`#journey/${project.slug}`}>Journey</a></li>}
      </ul>
      {links.some(({ temporary }) => temporary) && <p className="temporary-link-note">Some links are temporary placeholders.</p>}
    </section>
  );
}

function ProjectListSection({ title, items }) {
  const entries = Array.isArray(items) ? items.filter((item) => typeof item === 'string' && item.trim()) : [];
  if (!entries.length) return null;
  return (
    <section className="project-detail-section">
      <h2>{title}</h2>
      <ul>{entries.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}</ul>
    </section>
  );
}

function ProjectLearning({ items }) {
  const entries = Array.isArray(items) ? items.filter((item) => typeof item === 'string' && item.trim()) : [];
  if (!entries.length) return null;
  return (
    <section className="project-detail-section">
      <h2>Learning</h2>
      <ul className="project-learning-list">
        {entries.map((item, index) => <li key={`learning-${index}`}><ExpandableText text={item} /></li>)}
      </ul>
    </section>
  );
}

function ProjectGallery({ project }) {
  const images = project.images || [];
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const updateActive = () => {
    const track = trackRef.current;
    if (track?.clientWidth) setActive(Math.min(images.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  };
  const selectSlide = (index) => trackRef.current?.scrollTo({ left: index * trackRef.current.clientWidth, behavior: 'smooth' });
  const startDrag = (event) => {
    if (event.button !== 0 || !trackRef.current) return;
    dragRef.current = { x: event.clientX, left: trackRef.current.scrollLeft };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event) => {
    if (dragRef.current && trackRef.current) trackRef.current.scrollLeft = dragRef.current.left - (event.clientX - dragRef.current.x);
  };
  const stopDrag = () => { dragRef.current = null; setDragging(false); };

  if (!images.length) return (
    <div className="project-image-placeholder" role="img" aria-label={`Project screenshots for ${project.title} have not been added`}>
      <span>{project.title}</span><small>Project images will appear here</small>
    </div>
  );

  return <div className="project-gallery-wrap">
    <div className={`project-gallery-track${dragging ? ' is-dragging' : ''}`} ref={trackRef} onScroll={updateActive}
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag}
      role="region" aria-label={`${project.title} image carousel. Drag or swipe to browse.`}>
      {images.map((image, index) => <figure className="project-gallery-slide" key={`${image.src}-${index}`}>
        <img src={image.src} alt={image.alt || project.title} draggable="false" />
        {image.caption && <figcaption>{image.caption}</figcaption>}
      </figure>)}
    </div>
    {images.length > 1 && <>
      <div className="slide-dots" aria-label={`${project.title} image ${active + 1} of ${images.length}`}>
        {images.map((_, index) => <button type="button" key={index} className={`slide-dot${index === active ? ' active' : ''}`}
          onClick={() => selectSlide(index)} aria-label={`Show image ${index + 1} of ${images.length}`} aria-current={index === active ? 'true' : undefined} />)}
      </div>
    </>}
  </div>;
}

function ProjectDetail({ project }) {
  return (
    <article data-sec={`project/${project.slug}`} hidden className="project-detail">
      <h1>{project.title}</h1>
      <ProjectGallery project={project} />
      <h2>What it is</h2>
      <p>{project.description}</p>
      <h2>The problem</h2>
      <ExpandableText text={project.problem} />
      <h2>How it solves it</h2>
      <ExpandableText text={project.solution} />
      {project.technologies.length > 0 && (
        <ul className="chips">{project.technologies.map((item) => <li key={item}>{item}</li>)}</ul>
      )}
      <ProjectListSection title="Features" items={project.features} />
      <ProjectListSection title="Limitations" items={project.limitations} />
      <ProjectListSection title="Trade-offs" items={project['trade-offs']} />
      <ProjectLearning items={project.learnings} />
      <ProjectLinks project={project} />
    </article>
  );
}

function ProjectJourney({ project }) {
  if (!project.journey) return null;
  return (
    <article data-sec={`journey/${project.slug}`} hidden className="project-journey">
      <h1>Journey</h1>
      <p className="lead journey-copy">{project.journey}</p>
    </article>
  );
}

export default function ProjectPages() {
  const { projects } = usePortfolioContent();
  return <>{projects.map((project) => <ProjectDetail project={project} key={`detail-${project.slug}`} />)}{projects.map((project) => <ProjectJourney project={project} key={`journey-${project.slug}`} />)}</>;
}
