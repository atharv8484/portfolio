import { usePortfolioContent } from '../data/contentStore.js';

function ScrollCue({ text, label }) {
  return <div className="scroll-cue" aria-label={label}><span>{text}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></div>;
}

export default function AboutSection() {
  const { about } = usePortfolioContent();
  const [intro, biography, strengths] = about;
  return (
    <article data-sec="about" hidden>
      <section className="sub about-intro"><h1>{intro.title}</h1><p className="lead">{intro.body}</p><ScrollCue text="Scroll to explore" label="Scroll down to explore more about me" /></section>
      <section className="sub about-more">{biography.body.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}<ScrollCue text="Scroll to explore more" label="Scroll to explore more" /></section>
      <section className="sub about-strengths">
        <h1 className="strengths-heading">{strengths.title}</h1>
        <ol className="strength-list">{strengths.strengths.map((item) => <li key={item}>{item}</li>)}</ol>
        <ScrollCue text="Scroll to explore" label="Scroll down to explore the tools I use" />
      </section>
      <section className="sub about-tools">
        <h1 className="tools-heading">Tools I’ve explored</h1>
        <p className="tools-intro">I pick up technologies as an idea calls for them, learning what I need to bring each project to life.</p>
        <ul className="chips">{strengths.tools.split(',').map((item) => <li key={item}>{item.trim()}</li>)}</ul>
      </section>
    </article>
  );
}
